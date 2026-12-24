import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CadPartSpec, SculptBrush } from '../types';

/**
 * Welds seam vertices so sculpting never tears UV seams on spheres/tori.
 */
function weldGeometry(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const cleaned = geo.clone();
  cleaned.deleteAttribute('uv');
  cleaned.deleteAttribute('normal');
  const welded = mergeVertices(cleaned, 1e-3);
  welded.computeVertexNormals();
  return welded;
}

/**
 * High-subdivision smooth Clay Sphere (~7k verts)
 */
export function createClaySphereGeometry(): THREE.BufferGeometry {
  const raw = new THREE.SphereGeometry(40, 88, 66);
  return weldGeometry(raw);
}

/**
 * High-subdivision Organic Torus (~7.2k verts)
 */
export function createOrganicTorusGeometry(): THREE.BufferGeometry {
  const raw = new THREE.TorusGeometry(32, 14, 56, 104);
  return weldGeometry(raw);
}

/**
 * Sculpted Character Bust Base (head, brow ridge, eye sockets, nose, cheekbones, jaw, neck & shoulders).
 * Immediately recognizable iconic ZBrush Red Wax bust silhouette!
 */
export function createBustGeometry(): THREE.BufferGeometry {
  const raw = new THREE.SphereGeometry(1, 96, 80);
  const geo = weldGeometry(raw);
  const pos = geo.attributes.position;

  const gaussian = (dx: number, dy: number, dz: number, sx: number, sy: number, sz: number) =>
    Math.exp(-((dx * dx) / (sx * sx) + (dy * dy) / (sy * sy) + (dz * dz) / (sz * sz)));

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    let x = ux * 28;
    let y = uy * 46;
    let z = uz * 30;

    // 1. Cranium & Head proportions (y from +6 to +46)
    if (uy > 0.05) {
      // Slightly wider parietal/cranium, tapered jaw toward uy=0.05
      const headT = Math.min(1, (uy - 0.05) / 0.95);
      const widthScale = 0.78 + 0.28 * Math.sin(headT * Math.PI * 0.85);
      x *= widthScale;
      z *= 0.82 + 0.22 * Math.sin(headT * Math.PI * 0.9);
      // Slight back of skull fullness
      if (uz < 0) z -= Math.abs(uz) * 5.5 * Math.sin(headT * Math.PI);
    }

    // 2. Jawline & Chin (uy around -0.05 to +0.25, front uz > 0)
    if (uy > -0.18 && uy < 0.35) {
      const chin = gaussian(ux, uy - 0.06, uz - 0.92, 0.24, 0.14, 0.35);
      z += chin * 5.8;
      y -= chin * 2.2;
    }

    // 3. Neck pinch (uy from -0.42 to -0.06)
    if (uy <= 0.05 && uy >= -0.48) {
      const neckCenter = -0.24;
      const neckPinch = Math.exp(-Math.pow((uy - neckCenter) / 0.18, 2));
      const factor = 1 - 0.56 * neckPinch;
      x *= factor;
      z *= factor * 0.96;
      // Sternocleidomastoid subtle V-ridges
      if (uz > 0.1) {
        const scm = gaussian(Math.abs(ux) - 0.32, uy + 0.26, uz - 0.7, 0.22, 0.18, 0.45);
        z += scm * 1.8;
      }
    }

    // 4. Broad sculpted Shoulders & Chest plinth (uy < -0.32)
    if (uy < -0.30) {
      const shT = Math.min(1, (-0.30 - uy) / 0.55);
      const shoulderSpread = 1 + 1.15 * Math.sin(shT * Math.PI * 0.72);
      x *= shoulderSpread;
      z *= 0.52 + 0.38 * Math.sin(shT * Math.PI * 0.8);
      // Flatten bottom cleanly into a sculptor's bust plinth
      if (y < -36) {
        y = -36 - (y + 36) * 0.12;
      }
    }

    // 5. Facial features (front face uz > 0.2)
    if (uz > 0.15) {
      // Brow ridge
      const brow = gaussian(ux, uy - 0.46, uz - 0.85, 0.52, 0.075, 0.35);
      z += brow * 3.8;

      // Eye sockets (bilateral concave)
      const eyeL = gaussian(ux - 0.26, uy - 0.36, uz - 0.88, 0.17, 0.085, 0.30);
      const eyeR = gaussian(ux + 0.26, uy - 0.36, uz - 0.88, 0.17, 0.085, 0.30);
      z -= (eyeL + eyeR) * 4.4;

      // Nose bridge & tip
      const noseBridge = gaussian(ux, uy - 0.31, uz - 0.92, 0.095, 0.13, 0.35);
      const noseTip = gaussian(ux, uy - 0.22, uz - 0.95, 0.11, 0.065, 0.32);
      z += noseBridge * 4.2 + noseTip * 5.2;

      // Cheekbones (zygomatic arch)
      const cheekL = gaussian(ux - 0.42, uy - 0.26, uz - 0.78, 0.22, 0.11, 0.35);
      const cheekR = gaussian(ux + 0.42, uy - 0.26, uz - 0.78, 0.22, 0.11, 0.35);
      z += (cheekL + cheekR) * 3.0;
      x += (cheekL - cheekR) * 2.2;

      // Lips & mouth mound
      const upperLip = gaussian(ux, uy - 0.14, uz - 0.94, 0.20, 0.042, 0.28);
      const lowerLip = gaussian(ux, uy - 0.09, uz - 0.94, 0.17, 0.042, 0.28);
      const mouthLine = gaussian(ux, uy - 0.115, uz - 0.95, 0.21, 0.018, 0.25);
      z += upperLip * 2.8 + lowerLip * 2.4 - mouthLine * 2.2;
    }

    // 6. Subtle ears on sides
    const earL = gaussian(ux - 0.96, uy - 0.30, uz + 0.04, 0.16, 0.12, 0.14);
    const earR = gaussian(ux + 0.96, uy - 0.30, uz + 0.04, 0.16, 0.12, 0.14);
    x += (earL - earR) * 4.2;

    pos.setXYZ(i, x, y + 6, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Simple midpoint triangle subdivision to make hard-surface CAD meshes sculptable.
 */
function subdivideNonIndexed(geo: THREE.BufferGeometry, iterations: number): THREE.BufferGeometry {
  let current = geo.index ? geo.toNonIndexed() : geo.clone();
  for (let iter = 0; iter < iterations; iter++) {
    const pos = current.attributes.position;
    if (pos.count > 48000) break; // keep interactive speed on mobile
    const next = new Float32Array(pos.count * 4 * 3);
    let ptr = 0;
    for (let i = 0; i < pos.count; i += 3) {
      const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
      const bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1);
      const cx = pos.getX(i + 2), cy = pos.getY(i + 2), cz = pos.getZ(i + 2);

      const abx = (ax + bx) * 0.5, aby = (ay + by) * 0.5, abz = (az + bz) * 0.5;
      const bcx = (bx + cx) * 0.5, bcy = (by + cy) * 0.5, bcz = (bz + cz) * 0.5;
      const cax = (cx + ax) * 0.5, cay = (cy + ay) * 0.5, caz = (cz + az) * 0.5;

      // 4 sub-triangles
      next.set([ax, ay, az, abx, aby, abz, cax, cay, caz], ptr); ptr += 9;
      next.set([abx, aby, abz, bx, by, bz, bcx, bcy, bcz], ptr); ptr += 9;
      next.set([cax, cay, caz, bcx, bcy, bcz, cx, cy, cz], ptr); ptr += 9;
      next.set([abx, aby, abz, bcx, bcy, bcz, cax, cay, caz], ptr); ptr += 9;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(next, 3));
    current = g;
  }
  return weldGeometry(current);
}

/**
 * Merges a CAD assembly's parts and subdivides them so the user can sculpt on any CAD part!
 */
export function createSculptMeshFromCad(parts: CadPartSpec[]): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  for (const p of parts) {
    const g = p.geometry.index ? p.geometry.toNonIndexed() : p.geometry.clone();
    const mat = new THREE.Matrix4();
    const pos = p.position ? new THREE.Vector3(...p.position) : new THREE.Vector3();
    const rot = p.rotation ? new THREE.Euler(...p.rotation) : new THREE.Euler();
    mat.compose(pos, new THREE.Quaternion().setFromEuler(rot), new THREE.Vector3(1, 1, 1));
    g.applyMatrix4(mat);
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    g.deleteAttribute('color');
    geos.push(g);
  }
  const merged = mergeGeometries(geos, false);
  const subdivided = subdivideNonIndexed(merged, 2);
  subdivided.center();
  return subdivided;
}

/**
 * Builds vertex neighbor adjacency list for fast Laplacian Smooth brush.
 */
export function buildAdjacency(geo: THREE.BufferGeometry): number[][] {
  const count = geo.attributes.position.count;
  const adj: Set<number>[] = Array.from({ length: count }, () => new Set<number>());
  const idx = geo.index;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i);
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      adj[a].add(b); adj[a].add(c);
      adj[b].add(a); adj[b].add(c);
      adj[c].add(a); adj[c].add(b);
    }
  }
  return adj.map((s) => Array.from(s));
}

/**
 * Applies a single interactive ZBrush-style vertex sculpt stroke (with optional X-Symmetry).
 */
export function applySculptStroke(
  geo: THREE.BufferGeometry,
  adjacency: number[][],
  hitLocal: THREE.Vector3,
  normalLocal: THREE.Vector3,
  brush: SculptBrush,
  radius: number,
  strength: number,
  symmetryX: boolean
): void {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  if (!pos || !norm) return;

  const centers: { p: THREE.Vector3; n: THREE.Vector3 }[] = [
    { p: hitLocal.clone(), n: normalLocal.clone().normalize() },
  ];
  if (symmetryX && Math.abs(hitLocal.x) > 0.3) {
    centers.push({
      p: new THREE.Vector3(-hitLocal.x, hitLocal.y, hitLocal.z),
      n: new THREE.Vector3(-normalLocal.x, normalLocal.y, normalLocal.z).normalize(),
    });
  }

  const r2 = radius * radius;
  const v = new THREE.Vector3();
  const vn = new THREE.Vector3();

  // For smooth brush, snapshot positions to avoid directional bias
  const origPos = brush === 'smooth' ? new Float32Array(pos.array as Float32Array) : null;

  for (const c of centers) {
    const cx = c.p.x, cy = c.p.y, cz = c.p.z;
    const nx = c.n.x, ny = c.n.y, nz = c.n.z;

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const dx = vx - cx;
      const dy = vy - cy;
      const dz = vz - cz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= r2) continue;

      const d = Math.sqrt(d2);
      const u = 1 - d / radius;
      // Smooth cubic falloff (sharper for carve)
      const falloff = brush === 'carve' ? u * u * u : u * u * (3 - 2 * u);
      const delta = falloff * strength * radius * 0.14;

      if (brush === 'clay') {
        pos.setXYZ(i, vx + nx * delta, vy + ny * delta, vz + nz * delta);
      } else if (brush === 'carve') {
        pos.setXYZ(i, vx - nx * delta * 1.1, vy - ny * delta * 1.1, vz - nz * delta * 1.1);
      } else if (brush === 'inflate') {
        vn.fromBufferAttribute(norm, i).normalize();
        pos.setXYZ(i, vx + vn.x * delta, vy + vn.y * delta, vz + vn.z * delta);
      } else if (brush === 'flatten') {
        // Project onto plane passing through hit point with hit normal
        const distToPlane = dx * nx + dy * ny + dz * nz;
        const k = Math.min(1, falloff * strength * 0.65);
        pos.setXYZ(i, vx - nx * distToPlane * k, vy - ny * distToPlane * k, vz - nz * distToPlane * k);
      } else if (brush === 'smooth' && origPos) {
        const nbrs = adjacency[i];
        if (nbrs && nbrs.length > 0) {
          let ax = 0, ay = 0, az = 0;
          for (let j = 0; j < nbrs.length; j++) {
            const ni = nbrs[j] * 3;
            ax += origPos[ni];
            ay += origPos[ni + 1];
            az += origPos[ni + 2];
          }
          const inv = 1 / nbrs.length;
          const k = Math.min(0.85, falloff * strength * 0.75);
          pos.setXYZ(
            i,
            vx + (ax * inv - vx) * k,
            vy + (ay * inv - vy) * k,
            vz + (az * inv - vz) * k
          );
        }
      }
    }
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}
