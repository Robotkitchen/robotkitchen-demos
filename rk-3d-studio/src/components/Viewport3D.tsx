import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  CadAssembly, CameraPreset, EngineeringStats, MaterialSpec, ModifierStackState,
  SculptBaseId, SculptBrush, SculptShader, StressMetrics, ViewMode, WorkspaceMode,
} from '../types';
import { computeGeometryVolumeCm3, createMatCapTexture } from '../cad/materials';
import {
  applySculptStroke, buildAdjacency, createBustGeometry,
  createClaySphereGeometry, createOrganicTorusGeometry, createSculptMeshFromCad,
} from '../cad/sculptEngine';
import { applyModifierStack, hasActiveModifiers } from '../cad/modifiers';
import { paintStressHeatmap } from '../cad/stress';

export interface ViewportHandle {
  getExportRoot: () => THREE.Object3D | null;
  undoSculpt: () => void;
  resetSculpt: () => void;
  setCameraPreset: (preset: CameraPreset) => void;
}

export interface PenInfo {
  penDetected: boolean;
  pressure: number;
  drawing: boolean;
  pointerType: string;
}

interface Viewport3DProps {
  workspaceMode: WorkspaceMode;
  sculptBase: SculptBaseId;
  sculptShader: SculptShader;
  sculptBrush: SculptBrush;
  brushRadius: number;
  brushStrength: number;
  symmetryX: boolean;
  sculptPointerMode: 'draw' | 'orbit';
  penOnlySculpt: boolean;
  pressureToStrength: boolean;
  pressureToSize: boolean;
  onPenInfo?: (info: PenInfo) => void;
  assembly: CadAssembly;
  modifiers: ModifierStackState;
  explode: number;
  viewMode: ViewMode;
  edgedFaces: boolean;
  stressMode: boolean;
  stressMetrics: StressMetrics;
  materialSpec: MaterialSpec;
  onStatsChange: (stats: EngineeringStats) => void;
  onUndoCountChange: (count: number) => void;
}

interface PartRuntime {
  mesh: THREE.Mesh;
  edgeLines: THREE.LineSegments;
  wireOverlay: THREE.Mesh;
  basePositions: Float32Array;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  baseColor: number;
  metalness: number;
  roughness: number;
}

export const Viewport3D = forwardRef<ViewportHandle, Viewport3DProps>((props, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  // Scene refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const guideGroupRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);

  // MatCap textures
  const matcapRedRef = useRef<THREE.CanvasTexture | null>(null);
  const matcapGrayRef = useRef<THREE.CanvasTexture | null>(null);

  // Sculpt state refs
  const sculptMeshRef = useRef<THREE.Mesh | null>(null);
  const sculptWireRef = useRef<THREE.Mesh | null>(null);
  const sculptBasePosRef = useRef<Float32Array | null>(null);
  const sculptOriginalPosRef = useRef<Float32Array | null>(null);
  const sculptAdjRef = useRef<number[][]>([]);
  const sculptUndoRef = useRef<Float32Array[]>([]);
  const cursorRingRef = useRef<THREE.Mesh | null>(null);
  const isSculptingRef = useRef(false);

  // CAD parts runtime refs
  const cadPartsRef = useRef<PartRuntime[]>([]);

  const computeAndEmitStats = () => {
    const root = rootGroupRef.current;
    if (!root) return;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    let volCm3 = 0;
    let verts = 0;
    let tris = 0;
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && obj.userData?.exportable && obj.visible) {
        const m = obj as THREE.Mesh;
        const g = m.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        if (g.boundingBox) {
          const b = g.boundingBox.clone().applyMatrix4(m.matrixWorld);
          box.union(b);
        }
        volCm3 += computeGeometryVolumeCm3(g);
        const pos = g.attributes.position;
        if (pos) verts += pos.count;
        tris += g.index ? g.index.count / 3 : pos ? pos.count / 3 : 0;
      }
    });
    const size = new THREE.Vector3();
    if (!box.isEmpty()) box.getSize(size);
    const mat = propsRef.current.materialSpec;
    const infillFactor = mat.id === 'ALU6061' ? 1.0 : 0.42;
    const massG = Math.max(1, volCm3 * mat.densityGcm3 * infillFactor);
    const printTimeMin = mat.id === 'ALU6061' ? Math.round(volCm3 * 0.9 + 18) : Math.round(volCm3 * 1.45 + 14);
    const filamentCostUsd = Number(((massG / 1000) * mat.costPerKgUsd).toFixed(2));
    propsRef.current.onStatsChange({
      lengthMm: Number(size.x.toFixed(1)),
      widthMm: Number(size.z.toFixed(1)),
      heightMm: Number(size.y.toFixed(1)),
      volumeCm3: Number(volCm3.toFixed(1)),
      massG: Number(massG.toFixed(1)),
      printTimeMin,
      filamentCostUsd,
      vertexCount: Math.round(verts),
      triangleCount: Math.round(tris),
    });
  };

  const setCameraPreset = (preset: CameraPreset) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    ctrl.target.set(0, 4, 0);
    if (preset === 'persp') cam.position.set(115, 78, 128);
    else if (preset === 'top') cam.position.set(0, 185, 0.1);
    else if (preset === 'front') cam.position.set(0, 10, 185);
    else if (preset === 'left') cam.position.set(-185, 10, 0);
    cam.lookAt(ctrl.target);
    ctrl.update();
  };

  useImperativeHandle(ref, () => ({
    getExportRoot: () => rootGroupRef.current,
    setCameraPreset,
    undoSculpt: () => {
      const mesh = sculptMeshRef.current;
      if (!mesh || sculptUndoRef.current.length === 0) return;
      const prev = sculptUndoRef.current.pop()!;
      sculptBasePosRef.current = new Float32Array(prev);
      applyModifierStack(mesh.geometry, sculptBasePosRef.current, propsRef.current.modifiers);
      propsRef.current.onUndoCountChange(sculptUndoRef.current.length);
      computeAndEmitStats();
    },
    resetSculpt: () => {
      const mesh = sculptMeshRef.current;
      if (!mesh || !sculptOriginalPosRef.current) return;
      sculptBasePosRef.current = new Float32Array(sculptOriginalPosRef.current);
      sculptUndoRef.current = [];
      applyModifierStack(mesh.geometry, sculptBasePosRef.current, propsRef.current.modifiers);
      propsRef.current.onUndoCountChange(0);
      computeAndEmitStats();
    },
  }));

  // 1. Initialize Three.js Scene, Renderer, Lights, Grid, OrbitControls & Sculpt Pointer Events
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#101620');
    sceneRef.current = scene;

    const w = el.clientWidth || 800;
    const h = el.clientHeight || 500;
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.5, 2000);
    camera.position.set(115, 78, 128);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    el.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 4, 0);
    controls.minDistance = 35;
    controls.maxDistance = 420;
    controls.update();
    controlsRef.current = controls;

    // Studio 3-point + hemisphere lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
    keyLight.position.set(120, 160, 110);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 20;
    keyLight.shadow.camera.far = 450;
    const d = 130;
    keyLight.shadow.camera.left = -d; keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d; keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rimLight.position.set(-130, 80, -110);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf59e0b, 0.35);
    fillLight.position.set(-60, -40, 100);
    scene.add(fillLight);

    // Floor shadow plane + engineering grid
    const floorGeo = new THREE.PlaneGeometry(500, 500);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.28 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -48;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(300, 30, 0x334155, 0x1e293b);
    grid.position.y = -47.9;
    scene.add(grid);
    gridRef.current = grid;

    // Root group for active 3D model & guide lines
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);
    rootGroupRef.current = rootGroup;

    const guideGroup = new THREE.Group();
    scene.add(guideGroup);
    guideGroupRef.current = guideGroup;

    // MatCap textures
    matcapRedRef.current = createMatCapTexture('redwax');
    matcapGrayRef.current = createMatCapTexture('grayclay');

    // Sculpt brush cursor ring
    const ringGeo = new THREE.RingGeometry(0.88, 1.0, 40);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.9 });
    const cursorRing = new THREE.Mesh(ringGeo, ringMat);
    cursorRing.visible = false;
    cursorRing.renderOrder = 999;
    scene.add(cursorRing);
    cursorRingRef.current = cursorRing;

    // Raycaster for interactive ZBrush sculpting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getHit = (ev: PointerEvent) => {
      const mesh = sculptMeshRef.current;
      if (!mesh || !mesh.visible) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(mesh, false);
      return hits.length > 0 ? hits[0] : null;
    };

    const activeTouchIds = new Set<number>();
    let sculptPointerId = -1;
    let sculptPointerType = '';
    let lastPenInfo: PenInfo = { penDetected: false, pressure: 0, drawing: false, pointerType: '' };
    let penDetected = false;

    const emitPenInfo = (info: Partial<PenInfo>) => {
      const next = { ...lastPenInfo, ...info, penDetected };
      if (
        next.pressure === lastPenInfo.pressure && next.drawing === lastPenInfo.drawing &&
        next.pointerType === lastPenInfo.pointerType && next.penDetected === lastPenInfo.penDetected
      ) return;
      lastPenInfo = next;
      propsRef.current.onPenInfo?.(next);
    };

    // Pressure 0..1; mouse and devices reporting 0 fall back to 0.5
    const readPressure = (ev: PointerEvent) => {
      if (ev.pointerType === 'mouse') return 0.5;
      const pr = ev.pressure;
      if (!pr || pr <= 0) return 0.5;
      return Math.max(0.02, Math.min(1, pr));
    };

    const brushFor = (ev: PointerEvent) => {
      const p = propsRef.current;
      const pr = readPressure(ev);
      const isPen = ev.pointerType === 'pen';
      const strength = isPen && p.pressureToStrength ? p.brushStrength * (0.2 + 0.8 * pr) : p.brushStrength;
      const radius = isPen && p.pressureToSize ? p.brushRadius * (0.45 + 0.55 * pr) : p.brushRadius;
      return { strength, radius, pressure: pr };
    };

    // Should this pointer sculpt (vs. orbit)?
    const wantsSculpt = (ev: PointerEvent) => {
      const p = propsRef.current;
      if (p.workspaceMode !== 'sculpt') return false;
      if (ev.pointerType === 'pen') return true; // Apple Pencil always sculpts in ZBrush mode
      if (ev.pointerType === 'touch') {
        if (p.penOnlySculpt) return false; // palm rejection: fingers orbit / pinch / pan
        return p.sculptPointerMode === 'draw';
      }
      // mouse: left button sculpts unless Orbit mode is chosen
      return p.sculptPointerMode === 'draw';
    };

    const updateCursor = (hit: THREE.Intersection | null, ev?: PointerEvent) => {
      const ring = cursorRingRef.current;
      if (!ring) return;
      const p = propsRef.current;
      const allowed = ev ? wantsSculpt(ev) || (p.workspaceMode === 'sculpt' && ev.pointerType === 'pen') : p.sculptPointerMode === 'draw';
      if (!hit || p.workspaceMode !== 'sculpt' || !allowed) {
        ring.visible = false;
        return;
      }
      ring.visible = true;
      ring.scale.setScalar(ev ? brushFor(ev).radius : p.brushRadius);
      const normal = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize() : new THREE.Vector3(0, 0, 1);
      ring.position.copy(hit.point).addScaledVector(normal, 0.35);
      ring.lookAt(ring.position.clone().add(normal));
    };

    const doStroke = (hit: THREE.Intersection, ev: PointerEvent) => {
      const mesh = sculptMeshRef.current;
      if (!mesh || !sculptBasePosRef.current) return;
      const p = propsRef.current;
      const b = brushFor(ev);
      const localPt = mesh.worldToLocal(hit.point.clone());
      const localNorm = hit.face ? hit.face.normal.clone().normalize() : new THREE.Vector3(0, 1, 0);
      applySculptStroke(
        mesh.geometry,
        sculptAdjRef.current,
        localPt,
        localNorm,
        p.sculptBrush,
        b.radius,
        b.strength,
        p.symmetryX
      );
      if (!hasActiveModifiers(p.modifiers)) {
        sculptBasePosRef.current.set(mesh.geometry.attributes.position.array as Float32Array);
      }
      if (p.stressMode) {
        paintStressHeatmap(mesh.geometry, mesh.position, new THREE.Vector3(0, 35, 0), new THREE.Vector3(0, -35, 0), p.stressMetrics);
      }
    };

    const dom = renderer.domElement;

    // Capture phase: decide before OrbitControls (bubble phase) sees the event.
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.pointerType === 'pen') penDetected = true;
      if (ev.pointerType === 'touch') activeTouchIds.add(ev.pointerId);
      if (propsRef.current.workspaceMode !== 'sculpt') return;

      if (isSculptingRef.current) {
        // Palm / extra finger landing during a pen or sculpt stroke: ignore it, keep orbit locked.
        if (ev.pointerId !== sculptPointerId) {
          controls.enabled = false;
          ev.stopPropagation();
        }
        return;
      }

      if (ev.button !== 0 && ev.pointerType !== 'touch') return;
      if (!wantsSculpt(ev)) return;
      // Second finger while orbiting should pinch-zoom, not sculpt
      if (ev.pointerType === 'touch' && activeTouchIds.size > 1) return;
      const hit = getHit(ev);
      if (!hit) return;

      isSculptingRef.current = true;
      sculptPointerId = ev.pointerId;
      sculptPointerType = ev.pointerType;
      controls.enabled = false;
      // Only capture real hardware pointers; synthetic events have no active pointer id.
      if (ev.isTrusted) { try { dom.setPointerCapture(ev.pointerId); } catch { /* ignore */ } }
      if (sculptMeshRef.current) {
        const snap = new Float32Array(sculptMeshRef.current.geometry.attributes.position.array as Float32Array);
        sculptUndoRef.current.push(snap);
        if (sculptUndoRef.current.length > 25) sculptUndoRef.current.shift();
        propsRef.current.onUndoCountChange(sculptUndoRef.current.length);
      }
      doStroke(hit, ev);
      updateCursor(hit, ev);
      emitPenInfo({ pressure: readPressure(ev), drawing: true, pointerType: ev.pointerType });
    };

    const onPointerMove = (ev: PointerEvent) => {
      const p = propsRef.current;
      if (ev.pointerType === 'pen') penDetected = true;
      if (p.workspaceMode !== 'sculpt') { updateCursor(null); return; }

      if (isSculptingRef.current) {
        if (ev.pointerId !== sculptPointerId) return; // ignore palm movement mid-stroke
        // Use coalesced samples so fast Apple Pencil strokes stay continuous
        let samples: PointerEvent[] = [ev];
        try {
          const co = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [];
          if (co && co.length > 0) samples = co;
        } catch { /* ignore */ }
        let lastHit: THREE.Intersection | null = null;
        for (const s of samples) {
          const h = getHit(s);
          if (h) { doStroke(h, s); lastHit = h; }
        }
        updateCursor(lastHit ?? getHit(ev), ev);
        emitPenInfo({ pressure: readPressure(ev), drawing: true, pointerType: ev.pointerType });
        return;
      }

      const hit = getHit(ev);
      updateCursor(hit, ev);
      if (ev.pointerType === 'pen') emitPenInfo({ pressure: ev.buttons ? readPressure(ev) : 0, drawing: false, pointerType: 'pen' });
    };

    const endStroke = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch') activeTouchIds.delete(ev.pointerId);
      if (!isSculptingRef.current || ev.pointerId !== sculptPointerId) return;
      isSculptingRef.current = false;
      sculptPointerId = -1;
      controls.enabled = true;
      computeAndEmitStats();
      emitPenInfo({ pressure: 0, drawing: false, pointerType: sculptPointerType });
    };

    const onPointerLeave = (ev: PointerEvent) => {
      if (!isSculptingRef.current) updateCursor(null);
      if (ev.pointerType === 'pen' && !isSculptingRef.current) emitPenInfo({ pressure: 0, drawing: false });
    };

    const preventGesture = (e: Event) => e.preventDefault();

    dom.style.touchAction = 'none';
    dom.style.userSelect = 'none';
    (dom.style as unknown as Record<string, string>).webkitUserSelect = 'none';
    (dom.style as unknown as Record<string, string>).webkitTouchCallout = 'none';

    dom.addEventListener('pointerdown', onPointerDown, true);
    dom.addEventListener('pointermove', onPointerMove, true);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('contextmenu', preventGesture);
    window.addEventListener('pointerup', endStroke);
    window.addEventListener('pointercancel', endStroke);

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 800;
      const nh = el.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(el);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown, true);
      dom.removeEventListener('pointermove', onPointerMove, true);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('contextmenu', preventGesture);
      window.removeEventListener('pointerup', endStroke);
      window.removeEventListener('pointercancel', endStroke);
      controls.dispose();
      renderer.dispose();
      if (dom.parentNode === el) el.removeChild(dom);
    };
  }, []);

  // 2. Rebuild Active Geometry when workspaceMode, sculptBase, or CAD assembly changes
  useEffect(() => {
    const root = rootGroupRef.current;
    const guides = guideGroupRef.current;
    if (!root || !guides) return;

    // Dispose old objects
    while (root.children.length) {
      const c = root.children[0];
      root.remove(c);
      c.traverse((o) => {
        if ((o as THREE.Mesh).geometry) (o as THREE.Mesh).geometry.dispose();
      });
    }
    while (guides.children.length) guides.remove(guides.children[0]);
    cadPartsRef.current = [];
    sculptMeshRef.current = null;
    sculptWireRef.current = null;

    if (props.workspaceMode === 'sculpt') {
      let geo: THREE.BufferGeometry;
      if (props.sculptBase === 'bust') geo = createBustGeometry();
      else if (props.sculptBase === 'sphere') geo = createClaySphereGeometry();
      else if (props.sculptBase === 'torus') geo = createOrganicTorusGeometry();
      else geo = createSculptMeshFromCad(props.assembly.parts);

      sculptAdjRef.current = buildAdjacency(geo);
      const orig = new Float32Array(geo.attributes.position.array as Float32Array);
      sculptOriginalPosRef.current = orig;
      sculptBasePosRef.current = new Float32Array(orig);
      sculptUndoRef.current = [];
      props.onUndoCountChange(0);

      const mat = new THREE.MeshMatcapMaterial({ matcap: matcapRedRef.current });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = 'rk_sculpt_' + props.sculptBase;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.exportable = true;
      root.add(mesh);
      sculptMeshRef.current = mesh;

      // Optional Edged Faces (F4) wireframe overlay
      const wireMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.16 });
      const wireMesh = new THREE.Mesh(geo, wireMat);
      wireMesh.visible = props.edgedFaces;
      root.add(wireMesh);
      sculptWireRef.current = wireMesh;
    } else {
      // 3ds Max & Parametric CAD Multi-Part Assembly
      for (const p of props.assembly.parts) {
        const geo = p.geometry.clone();
        const basePositions = new Float32Array(geo.attributes.position.array as Float32Array);
        const mat = new THREE.MeshStandardMaterial({
          color: p.color,
          metalness: p.metalness ?? 0.3,
          roughness: p.roughness ?? 0.42,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.name = p.id;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.exportable = true;
        const basePos = new THREE.Vector3(...(p.position ?? [0, 0, 0]));
        mesh.position.copy(basePos);
        if (p.rotation) mesh.rotation.set(...p.rotation);

        // Crisp CAD technical edge lines
        const edgeGeo = new THREE.EdgesGeometry(geo, 28);
        const edgeMat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.32 });
        const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
        mesh.add(edgeLines);

        // 3ds Max F4 Edged Faces wireframe overlay
        const wireMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.22 });
        const wireOverlay = new THREE.Mesh(geo, wireMat);
        wireOverlay.visible = props.edgedFaces;
        mesh.add(wireOverlay);

        root.add(mesh);
        cadPartsRef.current.push({
          mesh, edgeLines, wireOverlay, basePositions, basePos,
          explodeOffset: new THREE.Vector3(...p.explodeOffset),
          baseColor: p.color,
          metalness: p.metalness ?? 0.3,
          roughness: p.roughness ?? 0.42,
        });
      }
    }
    computeAndEmitStats();
  }, [props.workspaceMode, props.sculptBase, props.assembly]);

  // 3. Apply Modifiers, Shaders, ViewMode, Explode, Edged Faces, and Stress Heatmap live
  useEffect(() => {
    const scene = sceneRef.current;
    const guides = guideGroupRef.current;
    if (!scene || !guides) return;

    // Scene background for blueprint vs studio
    scene.background = new THREE.Color(props.viewMode === 'blueprint' ? '#0c2340' : '#101620');
    if (cursorRingRef.current && props.workspaceMode !== 'sculpt') cursorRingRef.current.visible = false;

    if (props.workspaceMode === 'sculpt' && sculptMeshRef.current && sculptBasePosRef.current) {
      const mesh = sculptMeshRef.current;
      applyModifierStack(mesh.geometry, sculptBasePosRef.current, props.modifiers);

      if (props.stressMode) {
        paintStressHeatmap(mesh.geometry, mesh.position, new THREE.Vector3(0, 35, 0), new THREE.Vector3(0, -35, 0), props.stressMetrics);
        mesh.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.1 });
      } else if (props.viewMode === 'wireframe') {
        mesh.material = new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true });
      } else if (props.viewMode === 'xray') {
        mesh.material = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, depthWrite: false, roughness: 0.2 });
      } else if (props.viewMode === 'blueprint') {
        mesh.material = new THREE.MeshBasicMaterial({ color: 0x93c5fd, wireframe: true, transparent: true, opacity: 0.5 });
      } else if (props.sculptShader === 'redwax') {
        mesh.material = new THREE.MeshMatcapMaterial({ matcap: matcapRedRef.current });
      } else if (props.sculptShader === 'grayclay') {
        mesh.material = new THREE.MeshMatcapMaterial({ matcap: matcapGrayRef.current });
      } else {
        mesh.material = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.35, roughness: 0.38 });
      }
      if (sculptWireRef.current) {
        sculptWireRef.current.visible = props.edgedFaces && props.viewMode === 'solid';
      }
    } else if (props.workspaceMode === 'max') {
      while (guides.children.length) guides.remove(guides.children[0]);
      const ex = props.explode / 100;

      // Compute unified assembly bounds for cohesive 3ds Max modifiers
      const min = new THREE.Vector3(Infinity, Infinity, Infinity);
      const max = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
      for (const pr of cadPartsRef.current) {
        const bp = pr.basePositions;
        for (let i = 0; i < bp.length; i += 3) {
          const wx = bp[i] + pr.basePos.x;
          const wy = bp[i + 1] + pr.basePos.y;
          const wz = bp[i + 2] + pr.basePos.z;
          if (wx < min.x) min.x = wx; if (wx > max.x) max.x = wx;
          if (wy < min.y) min.y = wy; if (wy > max.y) max.y = wy;
          if (wz < min.z) min.z = wz; if (wz > max.z) max.z = wz;
        }
      }

      for (const pr of cadPartsRef.current) {
        // Shift bounds into part local space so Bend/Twist/Taper deforms the assembly cohesively
        const localBounds = {
          min: min.clone().sub(pr.basePos),
          max: max.clone().sub(pr.basePos),
        };
        applyModifierStack(pr.mesh.geometry, pr.basePositions, props.modifiers, localBounds);

        // Update exploded position
        pr.mesh.position.copy(pr.basePos).addScaledVector(pr.explodeOffset, ex);

        // Dashed assembly guide lines when exploded
        if (ex > 0.04 && pr.explodeOffset.lengthSq() > 4) {
          const lineGeo = new THREE.BufferGeometry().setFromPoints([pr.basePos, pr.mesh.position]);
          const lineMat = new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 3, gapSize: 2.5, transparent: true, opacity: 0.55 });
          const line = new THREE.Line(lineGeo, lineMat);
          line.computeLineDistances();
          guides.add(line);
        }

        // Refresh edge lines when modifiers active
        pr.edgeLines.geometry.dispose();
        pr.edgeLines.geometry = new THREE.EdgesGeometry(pr.mesh.geometry, 28);

        // Material & View Mode
        if (props.stressMode) {
          paintStressHeatmap(pr.mesh.geometry, pr.basePos, props.assembly.loadPoint, props.assembly.anchorPoint, props.stressMetrics);
          pr.mesh.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.12 });
          pr.edgeLines.visible = true;
          (pr.edgeLines.material as THREE.LineBasicMaterial).color.setHex(0x0f172a);
          (pr.edgeLines.material as THREE.LineBasicMaterial).opacity = 0.25;
        } else if (props.viewMode === 'wireframe') {
          pr.mesh.material = new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true });
          pr.edgeLines.visible = false;
        } else if (props.viewMode === 'xray') {
          pr.mesh.material = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, depthWrite: false, roughness: 0.2 });
          pr.edgeLines.visible = true;
          (pr.edgeLines.material as THREE.LineBasicMaterial).color.setHex(0x7dd3fc);
          (pr.edgeLines.material as THREE.LineBasicMaterial).opacity = 0.6;
        } else if (props.viewMode === 'blueprint') {
          pr.mesh.material = new THREE.MeshBasicMaterial({ color: 0x1d4ed8, transparent: true, opacity: 0.22, depthWrite: false });
          pr.edgeLines.visible = true;
          (pr.edgeLines.material as THREE.LineBasicMaterial).color.setHex(0xe0f2fe);
          (pr.edgeLines.material as THREE.LineBasicMaterial).opacity = 0.9;
        } else {
          pr.mesh.material = new THREE.MeshStandardMaterial({ color: pr.baseColor, metalness: pr.metalness, roughness: pr.roughness });
          pr.edgeLines.visible = true;
          (pr.edgeLines.material as THREE.LineBasicMaterial).color.setHex(0x94a3b8);
          (pr.edgeLines.material as THREE.LineBasicMaterial).opacity = 0.3;
        }
        pr.wireOverlay.visible = props.edgedFaces && props.viewMode === 'solid';
      }
    }

    computeAndEmitStats();
  }, [
    props.workspaceMode, props.sculptShader, props.modifiers, props.explode,
    props.viewMode, props.edgedFaces, props.stressMode, props.stressMetrics, props.materialSpec,
  ]);

  return <div ref={containerRef} className="w-full h-full relative touch-none select-none" />;
});

Viewport3D.displayName = 'Viewport3D';
