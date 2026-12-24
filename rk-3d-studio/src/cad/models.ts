import * as THREE from 'three';
import {
  CadAssembly, CadModelId, CadPartSpec, DxfEntity, Lang,
  MaterialSpec, ParamSpec, ParamValues, StressMetrics,
} from '../types';

export const CAD_PARAMS: Record<CadModelId, ParamSpec[]> = {
  magsafe: [
    { key: 'monitorThick', labelZh: '螢幕厚度', labelEn: 'Monitor Thickness', min: 8, max: 35, step: 1, unit: 'mm', defaultValue: 18 },
    { key: 'armLength', labelZh: '懸臂長度', labelEn: 'Arm Length', min: 45, max: 130, step: 5, unit: 'mm', defaultValue: 80 },
    { key: 'tiltAngle', labelZh: '仰角傾斜', labelEn: 'Tilt Angle', min: -15, max: 30, step: 1, unit: '°', defaultValue: 12 },
    { key: 'wallThick', labelZh: '結構壁厚', labelEn: 'Wall Thickness', min: 3, max: 8, step: 0.5, unit: 'mm', defaultValue: 4.5 },
    { key: 'cableSlot', labelZh: '理線槽寬度', labelEn: 'Cable Slot Width', min: 0, max: 12, step: 1, unit: 'mm', defaultValue: 6 },
  ],
  headphone: [
    { key: 'deskThick', labelZh: '桌面厚度', labelEn: 'Desk Thickness', min: 15, max: 55, step: 1, unit: 'mm', defaultValue: 30 },
    { key: 'hookWidth', labelZh: '掛鉤寬度', labelEn: 'Hook Width', min: 28, max: 60, step: 2, unit: 'mm', defaultValue: 40 },
    { key: 'armLength', labelZh: '掛臂伸出', labelEn: 'Arm Length', min: 55, max: 110, step: 5, unit: 'mm', defaultValue: 75 },
    { key: 'wallThick', labelZh: '結構壁厚', labelEn: 'Wall Thickness', min: 4, max: 10, step: 0.5, unit: 'mm', defaultValue: 5.5 },
    { key: 'gussetRib', labelZh: '加強肋高度', labelEn: 'Gusset Rib', min: 0, max: 22, step: 2, unit: 'mm', defaultValue: 14 },
  ],
  enclosure: [
    { key: 'length', labelZh: '外殼長度', labelEn: 'Length', min: 70, max: 180, step: 5, unit: 'mm', defaultValue: 120 },
    { key: 'width', labelZh: '外殼寬度', labelEn: 'Width', min: 50, max: 130, step: 5, unit: 'mm', defaultValue: 80 },
    { key: 'height', labelZh: '外殼高度', labelEn: 'Height', min: 25, max: 80, step: 5, unit: 'mm', defaultValue: 45 },
    { key: 'wallThick', labelZh: '外殼壁厚', labelEn: 'Wall Thickness', min: 2, max: 6, step: 0.5, unit: 'mm', defaultValue: 3 },
    { key: 'ventSlots', labelZh: '散熱槽數量', labelEn: 'Vent Slots', min: 0, max: 10, step: 1, unit: '個', defaultValue: 6 },
  ],
  gear: [
    { key: 'teeth', labelZh: '齒數', labelEn: 'Teeth Count', min: 12, max: 36, step: 1, unit: 'T', defaultValue: 20 },
    { key: 'module', labelZh: '模數 (Module)', labelEn: 'Module', min: 1.5, max: 4.0, step: 0.25, unit: 'mm', defaultValue: 2.5 },
    { key: 'bore', labelZh: '軸孔直徑', labelEn: 'Bore Diameter', min: 5, max: 16, step: 1, unit: 'mm', defaultValue: 8 },
    { key: 'gearThick', labelZh: '齒輪厚度', labelEn: 'Gear Thickness', min: 6, max: 22, step: 1, unit: 'mm', defaultValue: 12 },
    { key: 'bracketThick', labelZh: '支架厚度', labelEn: 'Bracket Thickness', min: 3, max: 8, step: 0.5, unit: 'mm', defaultValue: 5 },
  ],
};

export function getDefaultParams(id: CadModelId): ParamValues {
  const out: ParamValues = {};
  for (const p of CAD_PARAMS[id]) out[p.key] = p.defaultValue;
  return out;
}

function makeMetrics(peakStressMpa: number, mat: MaterialSpec, deflectionMm: number): StressMetrics {
  const sf = mat.yieldMpa / Math.max(0.1, peakStressMpa);
  const status = sf >= 2.0 ? 'safe' : sf >= 1.2 ? 'caution' : 'danger';
  return {
    peakStressMpa: Number(peakStressMpa.toFixed(1)),
    yieldStrengthMpa: mat.yieldMpa,
    safetyFactor: Number(Math.min(99, sf).toFixed(2)),
    deflectionMm: Number(Math.max(0.01, deflectionMm).toFixed(2)),
    status,
  };
}

function extrudeProfile(shape: THREE.Shape, depth: number, bevel = 0.6): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 2,
    steps: 4,
    curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

function buildMagSafe(p: ParamValues): CadAssembly {
  const mt = p.monitorThick ?? 18;
  const arm = p.armLength ?? 80;
  const tilt = ((p.tiltAngle ?? 12) * Math.PI) / 180;
  const w = p.wallThick ?? 4.5;
  const slot = p.cableSlot ?? 6;
  const clampWidth = 34;
  const jawDepth = 26;

  const clampShape = new THREE.Shape();
  clampShape.moveTo(0, 0);
  clampShape.lineTo(mt + w * 2, 0);
  clampShape.lineTo(mt + w * 2, jawDepth + w);
  clampShape.lineTo(mt + w, jawDepth + w);
  clampShape.lineTo(mt + w, w);
  clampShape.lineTo(w, w);
  clampShape.lineTo(w, jawDepth + w);
  clampShape.lineTo(0, jawDepth + w);
  clampShape.closePath();
  const clampGeo = extrudeProfile(clampShape, clampWidth, 0.7);
  clampGeo.translate(-(mt + w * 2) / 2, -(jawDepth + w) / 2, 0);

  const armH = Math.max(14, w * 3.1);
  const armShape = new THREE.Shape();
  armShape.moveTo(0, -armH / 2);
  armShape.lineTo(arm, -armH / 2 + 2);
  armShape.lineTo(arm, armH / 2 - 2);
  armShape.lineTo(0, armH / 2);
  armShape.closePath();
  if (slot > 1) {
    const hole = new THREE.Path();
    const sx = arm * 0.28, sw = arm * 0.44, sh = Math.min(slot, armH * 0.55);
    hole.moveTo(sx, -sh / 2); hole.lineTo(sx + sw, -sh / 2); hole.lineTo(sx + sw, sh / 2); hole.lineTo(sx, sh / 2); hole.closePath();
    armShape.holes.push(hole);
  }
  const armGeo = extrudeProfile(armShape, Math.max(16, w * 3.4), 0.5);

  const puckR = 30;
  const cradleShape = new THREE.Shape();
  cradleShape.absarc(0, 0, puckR, 0, Math.PI * 2, false);
  const innerHole = new THREE.Path();
  innerHole.absarc(0, 0, 14, 0, Math.PI * 2, true);
  cradleShape.holes.push(innerHole);
  const cradleGeo = extrudeProfile(cradleShape, w + 3.5, 0.8);
  cradleGeo.rotateY(Math.PI / 2 - tilt);

  const padGeo = new THREE.BoxGeometry(2.2, jawDepth - 4, clampWidth - 6, 2, 6, 6);
  const screwGeo = new THREE.CylinderGeometry(3.2, 3.2, 18, 20, 4);
  screwGeo.rotateZ(Math.PI / 2);
  const knobGeo = new THREE.CylinderGeometry(8.5, 8.5, 5, 24, 2);
  knobGeo.rotateZ(Math.PI / 2);
  knobGeo.translate(-9, 0, 0);

  const parts: CadPartSpec[] = [
    { id: 'clamp', nameZh: '螢幕 C 型夾具本體', nameEn: 'Monitor Clamp Body', geometry: clampGeo, color: 0x3b4859, metalness: 0.25, roughness: 0.45, explodeOffset: [-26, 0, 0], position: [-arm * 0.45, 0, 0] },
    { id: 'arm', nameZh: '懸臂支撐臂', nameEn: 'Cantilever Support Arm', geometry: armGeo, color: 0x52637a, metalness: 0.3, roughness: 0.4, explodeOffset: [0, 18, 0], position: [-arm * 0.45 + (mt + w * 2) / 2 - 2, 0, 0] },
    { id: 'cradle', nameZh: 'MagSafe 磁吸環座', nameEn: 'MagSafe Ring Cradle', geometry: cradleGeo, color: 0xf59e0b, metalness: 0.35, roughness: 0.32, explodeOffset: [34, 8, 0], position: [-arm * 0.45 + (mt + w * 2) / 2 + arm, 0, 0] },
    { id: 'pad', nameZh: '矽膠防滑墊片', nameEn: 'Silicone Grip Pad', geometry: padGeo, color: 0x1e293b, metalness: 0.05, roughness: 0.85, explodeOffset: [-10, -24, 0], position: [-arm * 0.45 + mt / 2 - 1.5, 2, 0] },
    { id: 'screw', nameZh: '防鬆手轉螺絲', nameEn: 'Knurled Thumbscrew', geometry: screwGeo, color: 0xcbd5e1, metalness: 0.85, roughness: 0.22, explodeOffset: [-48, 0, 0], position: [-arm * 0.45 - (mt + w * 2) / 2 - 6, 4, 0] },
    { id: 'knob', nameZh: '手轉旋鈕頭', nameEn: 'Thumbscrew Knob', geometry: knobGeo, color: 0x94a3b8, metalness: 0.78, roughness: 0.28, explodeOffset: [-58, 0, 0], position: [-arm * 0.45 - (mt + w * 2) / 2 - 6, 4, 0] },
  ];

  const loadPoint = new THREE.Vector3(-arm * 0.45 + (mt + w * 2) / 2 + arm, 0, 0);
  const anchorPoint = new THREE.Vector3(-arm * 0.45 + (mt + w * 2) / 2, 0, 0);

  const calcStress = (loadKg: number, mat: MaterialSpec): StressMetrics => {
    const F = loadKg * 9.81;
    const b = Math.max(16, w * 3.4);
    const h = Math.max(12, armH - slot * 0.45);
    const M = F * arm;
    const I = (b * Math.pow(h, 3)) / 12;
    const peakMpa = ((M * (h / 2)) / Math.max(1, I)) * 1.35;
    const E = mat.modulusGpa * 1000;
    const defl = (F * Math.pow(arm, 3)) / (3 * E * Math.max(1, I));
    return makeMetrics(peakMpa, mat, defl);
  };

  const dxfEntities: DxfEntity[] = [
    { type: 'rect', x: 0, y: 0, w: mt + w * 2, h: jawDepth + w, layer: 'OUTLINE' },
    { type: 'rect', x: w, y: w, w: mt, h: jawDepth, layer: 'CUTOUT' },
    { type: 'rect', x: mt + w * 2, y: 4, w: arm, h: armH, layer: 'ARM' },
    { type: 'circle', x: mt + w * 2 + arm + 32, y: 12, r: puckR, layer: 'CRADLE' },
    { type: 'circle', x: mt + w * 2 + arm + 32, y: 12, r: 14, layer: 'CUTOUT' },
  ];

  const pyScript = [
    '# Robot Kitchen 3D Studio — Parametric build123d Script',
    '# Model: MagSafe Monitor Phone Mount',
    'from build123d import *',
    '',
    'monitor_thick = ' + mt,
    'arm_length = ' + arm,
    'tilt_angle = ' + (p.tiltAngle ?? 12),
    'wall_thick = ' + w,
    'cable_slot = ' + slot,
    'clamp_width = ' + clampWidth,
    '',
    'with BuildPart() as mount:',
    '    Box(monitor_thick + wall_thick * 2, 30, clamp_width)',
    '    with Locations((0, wall_thick / 2, 0)):',
    '        Box(monitor_thick, 26, clamp_width + 2, mode=Mode.SUBTRACT)',
    '    with Locations(((monitor_thick + wall_thick * 2) / 2 + arm_length / 2, 0, 0)):',
    '        Box(arm_length, max(14, wall_thick * 3.1), max(16, wall_thick * 3.4))',
    '    with Locations(((monitor_thick + wall_thick * 2) / 2 + arm_length, 0, 0)):',
    '        with Locations(Rotation(0, 90 - tilt_angle, 0)):',
    '            Cylinder(radius=30, height=wall_thick + 3.5)',
    '            Cylinder(radius=14, height=wall_thick + 6, mode=Mode.SUBTRACT)',
    '',
    'export_step(mount.part, "rk_magsafe_monitor_mount.step")',
    'export_stl(mount.part, "rk_magsafe_monitor_mount.stl")',
  ].join('\n');

  return {
    parts, loadPoint, anchorPoint, calcStress, dxfEntities, pyScript,
    bom: (lang: Lang, massG: number, mat: MaterialSpec) =>
      lang === 'zh' ? [
        { part: '螢幕夾具 + 懸臂 + MagSafe 環座', qty: '1 組', spec: mat.id + ' · 約 ' + massG.toFixed(0) + ' g', source: '3D 列印 / CNC' },
        { part: 'MagSafe 磁鐵環 (Ø56mm)', qty: '1 片', spec: 'N52 強力磁環', source: '市售標準件' },
        { part: 'M6 手轉防鬆螺絲', qty: '1 顆', spec: 'M6 × 20mm', source: '五金標準件' },
        { part: '2mm 矽膠止滑墊片', qty: '2 片', spec: '自黏防刮墊', source: '市售標準件' },
      ] : [
        { part: 'Clamp + Arm + MagSafe Cradle', qty: '1 set', spec: mat.id + ' · ~' + massG.toFixed(0) + ' g', source: '3D Print / CNC' },
        { part: 'MagSafe Magnet Ring (Ø56mm)', qty: '1 pc', spec: 'N52 Neodymium', source: 'Off-the-shelf' },
        { part: 'M6 Knurled Thumbscrew', qty: '1 pc', spec: 'M6 × 20mm', source: 'Hardware' },
        { part: '2mm Silicone Grip Pad', qty: '2 pcs', spec: 'Adhesive pad', source: 'Hardware' },
      ],
    steps: (lang: Lang, mat: MaterialSpec) =>
      lang === 'zh' ? [
        '列印建議：' + mat.id + ' 材料，0.2mm 層高，4 圈外壁，35% 陀螺儀填充（噴嘴 ' + mat.nozzleC + ' / 熱床 ' + mat.bedC + '）。',
        '將夾具側放平貼列印床，讓受力纖維沿懸臂方向延伸以獲得最高抗彎強度。',
        '在夾具內側貼上 2mm 矽膠止滑墊，旋入 M6 手轉螺絲。',
        '將 MagSafe 磁吸環嵌入前端凹槽並走線穿過理線槽即完成。',
      ] : [
        'Print settings: ' + mat.id + ', 0.2mm layers, 4 walls, 35% gyroid infill (' + mat.nozzleC + ' / ' + mat.bedC + ').',
        'Orient clamp + arm flat on its side so layer lines follow the bending load path.',
        'Apply 2mm silicone grip pads inside jaws and thread in the M6 thumbscrew.',
        'Press-fit MagSafe ring into the cradle recess and route cable through slot.',
      ],
  };
}

function buildHeadphoneClamp(p: ParamValues): CadAssembly {
  const dt = p.deskThick ?? 30;
  const hw = p.hookWidth ?? 40;
  const arm = p.armLength ?? 75;
  const w = p.wallThick ?? 5.5;
  const rib = p.gussetRib ?? 14;
  const clampDepth = 36;

  const cShape = new THREE.Shape();
  cShape.moveTo(0, 0); cShape.lineTo(clampDepth + w, 0); cShape.lineTo(clampDepth + w, w);
  cShape.lineTo(w, w); cShape.lineTo(w, dt + w); cShape.lineTo(clampDepth + w, dt + w);
  cShape.lineTo(clampDepth + w, dt + w * 2); cShape.lineTo(0, dt + w * 2); cShape.closePath();
  const clampGeo = extrudeProfile(cShape, hw, 0.8);
  clampGeo.translate(-clampDepth / 2, -(dt + w * 2) / 2, 0);

  const hookShape = new THREE.Shape();
  hookShape.moveTo(0, 0); hookShape.lineTo(-arm, 0); hookShape.lineTo(-arm, 16);
  hookShape.lineTo(-arm + w, 16); hookShape.lineTo(-arm + w, w); hookShape.lineTo(0, w);
  if (rib > 1) { hookShape.lineTo(0, w + rib); hookShape.lineTo(-Math.min(arm * 0.55, rib * 1.9), w); }
  hookShape.closePath();
  const hookGeo = extrudeProfile(hookShape, hw * 0.86, 0.7);

  const screwH = Math.max(28, dt * 0.85);
  const screwGeo = new THREE.CylinderGeometry(5, 5, screwH, 24, 6);
  const tbarGeo = new THREE.CylinderGeometry(4, 4, 34, 18, 2);
  tbarGeo.rotateZ(Math.PI / 2);
  const padGeo = new THREE.CylinderGeometry(11, 10, 4, 28, 2);

  const clipShape = new THREE.Shape();
  clipShape.absarc(0, 0, 9, -Math.PI * 0.75, Math.PI * 0.75, false);
  clipShape.absarc(0, 0, 5.5, Math.PI * 0.75, -Math.PI * 0.75, true);
  clipShape.closePath();
  const clipGeo = extrudeProfile(clipShape, 14, 0.4);
  clipGeo.rotateY(Math.PI / 2);

  const parts: CadPartSpec[] = [
    { id: 'c_clamp', nameZh: '重型桌面 C 型夾具', nameEn: 'Heavy-Duty C-Clamp Frame', geometry: clampGeo, color: 0x334155, metalness: 0.28, roughness: 0.42, explodeOffset: [22, 0, 0], position: [arm * 0.28, 0, 0] },
    { id: 'hook', nameZh: '加筋耳機掛鉤臂', nameEn: 'Reinforced Headphone Hook', geometry: hookGeo, color: 0xf59e0b, metalness: 0.3, roughness: 0.35, explodeOffset: [-34, -8, 0], position: [arm * 0.28 - clampDepth / 2 + 1, -(dt + w * 2) / 2, 0] },
    { id: 'screw', nameZh: '下壓鎖緊螺桿', nameEn: 'Threaded Clamp Screw', geometry: screwGeo, color: 0xcbd5e1, metalness: 0.85, roughness: 0.22, explodeOffset: [22, -32, 0], position: [arm * 0.28 + 6, -(dt + w * 2) / 2 - screwH * 0.22, 0] },
    { id: 'tbar', nameZh: 'T 型省力握把', nameEn: 'Ergonomic T-Handle', geometry: tbarGeo, color: 0x94a3b8, metalness: 0.78, roughness: 0.28, explodeOffset: [22, -46, 0], position: [arm * 0.28 + 6, -(dt + w * 2) / 2 - screwH * 0.72, 0] },
    { id: 'swivel_pad', nameZh: '萬向保護壓墊', nameEn: 'Swivel Pressure Pad', geometry: padGeo, color: 0x1e293b, metalness: 0.1, roughness: 0.8, explodeOffset: [22, -14, 0], position: [arm * 0.28 + 6, -(dt + w * 2) / 2 + screwH * 0.28, 0] },
    { id: 'cable_clip', nameZh: '側邊理線扣環', nameEn: 'Side Cable Management Clip', geometry: clipGeo, color: 0x38bdf8, metalness: 0.2, roughness: 0.45, explodeOffset: [22, 10, 28], position: [arm * 0.28 - clampDepth / 2 + 8, 2, hw / 2 + 7] },
  ];

  const loadPoint = new THREE.Vector3(arm * 0.28 - clampDepth / 2 - arm * 0.75, -(dt + w * 2) / 2 + w, 0);
  const anchorPoint = new THREE.Vector3(arm * 0.28 - clampDepth / 2, -(dt + w * 2) / 2 + w, 0);

  const calcStress = (loadKg: number, mat: MaterialSpec): StressMetrics => {
    const F = loadKg * 9.81;
    const effH = w + rib * 0.48;
    const b = hw * 0.86;
    const M = F * (arm * 0.82);
    const I = (b * Math.pow(effH, 3)) / 12;
    const peakMpa = ((M * (effH / 2)) / Math.max(1, I)) * 1.4;
    const E = mat.modulusGpa * 1000;
    const defl = (F * Math.pow(arm * 0.82, 3)) / (3 * E * Math.max(1, I));
    return makeMetrics(peakMpa, mat, defl);
  };

  const dxfEntities: DxfEntity[] = [
    { type: 'rect', x: 0, y: 0, w: clampDepth + w, h: dt + w * 2, layer: 'CLAMP' },
    { type: 'rect', x: w, y: w, w: clampDepth, h: dt, layer: 'CUTOUT' },
    { type: 'rect', x: -arm, y: 0, w: arm, h: w, layer: 'HOOK' },
    { type: 'circle', x: clampDepth * 0.65, y: w / 2, r: 5, layer: 'SCREW_HOLE' },
  ];

  const pyScript = [
    '# Robot Kitchen 3D Studio — Parametric build123d Script',
    '# Model: Desk Headphone & Cable Clamp',
    'from build123d import *',
    'desk_thick = ' + dt,
    'hook_width = ' + hw,
    'arm_length = ' + arm,
    'wall_thick = ' + w,
    'gusset_rib = ' + rib,
    'with BuildPart() as clamp:',
    '    Box(36 + wall_thick, desk_thick + wall_thick * 2, hook_width)',
    '    with Locations((wall_thick / 2, 0, 0)):',
    '        Box(36, desk_thick, hook_width + 2, mode=Mode.SUBTRACT)',
    '    with Locations((-(36 + wall_thick) / 2 - arm_length / 2, -(desk_thick + wall_thick) / 2, 0)):',
    '        Box(arm_length, wall_thick, hook_width * 0.86)',
    'export_step(clamp.part, "rk_desk_headphone_clamp.step")',
    'export_stl(clamp.part, "rk_desk_headphone_clamp.stl")',
  ].join('\n');

  return {
    parts, loadPoint, anchorPoint, calcStress, dxfEntities, pyScript,
    bom: (lang: Lang, massG: number, mat: MaterialSpec) =>
      lang === 'zh' ? [
        { part: 'C 型桌面夾具 + 加筋耳機掛臂', qty: '1 件', spec: mat.id + ' · 約 ' + massG.toFixed(0) + ' g', source: '3D 列印 / CNC' },
        { part: 'M10 鎖緊螺桿與 T 型握把', qty: '1 組', spec: '螺距 1.5mm 強化列印', source: '3D 列印' },
        { part: '萬向保護壓墊', qty: '1 個', spec: '卡扣式防傷桌墊', source: '3D 列印 / TPU' },
        { part: '側邊理線扣', qty: '1 個', spec: 'Ø11mm 線槽', source: '3D 列印' },
      ] : [
        { part: 'C-Clamp Frame + Reinforced Hook', qty: '1 pc', spec: mat.id + ' · ~' + massG.toFixed(0) + ' g', source: '3D Print / CNC' },
        { part: 'M10 Clamp Screw & T-Handle', qty: '1 set', spec: '1.5mm pitch', source: '3D Print' },
        { part: 'Swivel Pressure Pad', qty: '1 pc', spec: 'Snap-on TPU/PLA', source: '3D Print' },
        { part: 'Side Cable Clip', qty: '1 pc', spec: 'Ø11mm slot', source: '3D Print' },
      ],
    steps: (lang: Lang, mat: MaterialSpec) =>
      lang === 'zh' ? [
        '列印建議：' + mat.id + '，5 圈外壁、40% 填充（' + mat.nozzleC + ' / ' + mat.bedC + '），平躺側放列印以最大化掛臂抗折強度。',
        '將螺桿由下顎螺孔旋入，上方卡入萬向壓墊避免壓傷木桌。',
        '夾在桌面邊緣鎖緊，耳機線可順手扣入側邊理線環。',
      ] : [
        'Print settings: ' + mat.id + ', 5 walls, 40% infill (' + mat.nozzleC + ' / ' + mat.bedC + '), print flat on its side for peak strength.',
        'Thread clamp screw through lower jaw and snap swivel pad onto its tip.',
        'Tighten onto desk edge and route headphone cable into side clip.',
      ],
  };
}

function buildEnclosure(p: ParamValues): CadAssembly {
  const L = p.length ?? 120;
  const W = p.width ?? 80;
  const H = p.height ?? 45;
  const t = p.wallThick ?? 3;
  const vents = Math.round(p.ventSlots ?? 6);

  const baseRing = new THREE.Shape();
  baseRing.moveTo(-L / 2, -W / 2); baseRing.lineTo(L / 2, -W / 2); baseRing.lineTo(L / 2, W / 2); baseRing.lineTo(-L / 2, W / 2); baseRing.closePath();
  const cavity = new THREE.Path();
  cavity.moveTo(-L / 2 + t, -W / 2 + t); cavity.lineTo(L / 2 - t, -W / 2 + t); cavity.lineTo(L / 2 - t, W / 2 - t); cavity.lineTo(-L / 2 + t, W / 2 - t); cavity.closePath();
  baseRing.holes.push(cavity);
  const wallGeo = extrudeProfile(baseRing, H - t, 0.5);
  wallGeo.rotateX(Math.PI / 2);
  const floorGeo = new THREE.BoxGeometry(L, t, W, 6, 1, 6);

  const lidShape = new THREE.Shape();
  lidShape.moveTo(-L / 2, -W / 2); lidShape.lineTo(L / 2, -W / 2); lidShape.lineTo(L / 2, W / 2); lidShape.lineTo(-L / 2, W / 2); lidShape.closePath();
  if (vents > 0) {
    const slotW = Math.min(3.8, (L * 0.62) / (vents * 1.9));
    const slotL = W * 0.56;
    const totalSpan = vents * slotW * 1.9;
    const startX = -totalSpan / 2 + slotW * 0.45;
    for (let i = 0; i < vents; i++) {
      const sx = startX + i * slotW * 1.9;
      const vh = new THREE.Path();
      vh.moveTo(sx, -slotL / 2); vh.lineTo(sx + slotW, -slotL / 2); vh.lineTo(sx + slotW, slotL / 2); vh.lineTo(sx, slotL / 2); vh.closePath();
      lidShape.holes.push(vh);
    }
  }
  const lidGeo = extrudeProfile(lidShape, t + 1.2, 0.5);
  lidGeo.rotateX(Math.PI / 2);

  const standoffGeo = new THREE.CylinderGeometry(3.2, 3.8, Math.min(12, H * 0.35), 12, 2);
  const screwGeo = new THREE.CylinderGeometry(2.6, 2.6, 4.5, 16, 1);

  const earShape = new THREE.Shape();
  earShape.moveTo(0, -14); earShape.lineTo(14, -10); earShape.lineTo(14, 10); earShape.lineTo(0, 14); earShape.closePath();
  const earHole = new THREE.Path(); earHole.absarc(8, 0, 2.8, 0, Math.PI * 2, true); earShape.holes.push(earHole);
  const earGeoL = extrudeProfile(earShape, t + 1, 0.3); earGeoL.rotateX(Math.PI / 2);
  const earGeoR = earGeoL.clone(); earGeoR.rotateY(Math.PI);

  const parts: CadPartSpec[] = [
    { id: 'base_walls', nameZh: '主外殼側壁', nameEn: 'Enclosure Side Walls', geometry: wallGeo, color: 0x334155, metalness: 0.25, roughness: 0.45, explodeOffset: [0, -10, 0], position: [0, 0, 0] },
    { id: 'base_floor', nameZh: '主外殼底板', nameEn: 'Enclosure Floor Plate', geometry: floorGeo, color: 0x293548, metalness: 0.25, roughness: 0.48, explodeOffset: [0, -24, 0], position: [0, -(H - t) / 2, 0] },
    { id: 'lid', nameZh: '散熱上蓋板', nameEn: 'Ventilated Top Lid', geometry: lidGeo, color: 0xf59e0b, metalness: 0.3, roughness: 0.35, explodeOffset: [0, 34, 0], position: [0, (H - t) / 2 + t * 0.6, 0] },
    { id: 'ear_r', nameZh: '右側壁掛耳', nameEn: 'Right Mounting Ear', geometry: earGeoL, color: 0x475569, metalness: 0.3, roughness: 0.4, explodeOffset: [24, -14, 0], position: [L / 2 - 1, -(H - t) / 2 + 1, 0] },
    { id: 'ear_l', nameZh: '左側壁掛耳', nameEn: 'Left Mounting Ear', geometry: earGeoR, color: 0x475569, metalness: 0.3, roughness: 0.4, explodeOffset: [-24, -14, 0], position: [-L / 2 + 1, -(H - t) / 2 + 1, 0] },
  ];

  const sx = L / 2 - t - 10, sz = W / 2 - t - 10;
  [[-sx, -sz], [sx, -sz], [sx, sz], [-sx, sz]].forEach(([cx, cz], idx) => {
    parts.push({ id: 'standoff_' + idx, nameZh: 'PCB 支撐柱 #' + (idx + 1), nameEn: 'PCB Standoff #' + (idx + 1), geometry: standoffGeo.clone(), color: 0x38bdf8, metalness: 0.5, roughness: 0.35, explodeOffset: [cx * 0.15, 6, cz * 0.15], position: [cx, -(H - t) / 2 + Math.min(12, H * 0.35) / 2 + t / 2, cz] });
    parts.push({ id: 'm3_' + idx, nameZh: 'M3 內六角螺絲 #' + (idx + 1), nameEn: 'M3 Corner Screw #' + (idx + 1), geometry: screwGeo.clone(), color: 0xe2e8f0, metalness: 0.9, roughness: 0.2, explodeOffset: [cx * 0.12, 52, cz * 0.12], position: [cx, (H - t) / 2 + t + 1.5, cz] });
  });

  const loadPoint = new THREE.Vector3(0, (H - t) / 2 + t, 0);
  const anchorPoint = new THREE.Vector3(0, -(H - t) / 2, 0);

  const calcStress = (loadKg: number, mat: MaterialSpec): StressMetrics => {
    const F = loadKg * 9.81;
    const ventPenalty = 1 + vents * 0.055;
    const peakMpa = ((0.75 * F * W) / Math.max(1, L * t * t)) * ventPenalty;
    const E = mat.modulusGpa * 1000;
    const defl = (0.04 * F * Math.pow(W, 3)) / Math.max(1, E * L * Math.pow(t, 3));
    return makeMetrics(peakMpa, mat, defl);
  };

  const dxfEntities: DxfEntity[] = [
    { type: 'rect', x: 0, y: 0, w: L, h: W, layer: 'OUTLINE' },
    { type: 'rect', x: t, y: t, w: L - t * 2, h: W - t * 2, layer: 'CAVITY' },
    { type: 'circle', x: 10, y: 10, r: 1.6, layer: 'M3_HOLES' },
    { type: 'circle', x: L - 10, y: 10, r: 1.6, layer: 'M3_HOLES' },
    { type: 'circle', x: L - 10, y: W - 10, r: 1.6, layer: 'M3_HOLES' },
    { type: 'circle', x: 10, y: W - 10, r: 1.6, layer: 'M3_HOLES' },
  ];

  const pyScript = [
    '# Robot Kitchen 3D Studio — Parametric build123d Script',
    '# Model: Electronics / LED Enclosure',
    'from build123d import *',
    'L, W, H = ' + L + ', ' + W + ', ' + H,
    'wall = ' + t,
    'vent_slots = ' + vents,
    'with BuildPart() as base:',
    '    Box(L, W, H)',
    '    with Locations((0, 0, wall)):',
    '        Box(L - wall * 2, W - wall * 2, H, mode=Mode.SUBTRACT)',
    'export_step(base.part, "rk_electronics_enclosure.step")',
    'export_stl(base.part, "rk_electronics_enclosure.stl")',
  ].join('\n');

  return {
    parts, loadPoint, anchorPoint, calcStress, dxfEntities, pyScript,
    bom: (lang: Lang, massG: number, mat: MaterialSpec) =>
      lang === 'zh' ? [
        { part: '主外殼底座 + 散熱蓋 (' + L + '×' + W + '×' + H + 'mm)', qty: '1 組', spec: mat.id + ' · 約 ' + massG.toFixed(0) + ' g', source: '3D 列印 / CNC' },
        { part: 'M3 × 10mm 內六角螺絲', qty: '4 顆', spec: '不鏽鋼 304', source: '五金標準件' },
        { part: 'M3 熱熔銅螺母', qty: '4 顆', spec: 'Ø4.6 × 5mm', source: '電子耗材' },
      ] : [
        { part: 'Base + Ventilated Lid (' + L + '×' + W + '×' + H + 'mm)', qty: '1 set', spec: mat.id + ' · ~' + massG.toFixed(0) + ' g', source: '3D Print / CNC' },
        { part: 'M3 × 10mm Socket Head Screws', qty: '4 pcs', spec: '304 Stainless', source: 'Hardware' },
        { part: 'M3 Brass Heat-Set Inserts', qty: '4 pcs', spec: 'OD 4.6 × 5mm', source: 'Hardware' },
      ],
    steps: (lang: Lang, mat: MaterialSpec) =>
      lang === 'zh' ? [
        '列印建議：' + mat.id + '，0.2mm 層高、3 圈外壁、25% 填充（' + mat.nozzleC + ' / ' + mat.bedC + '），上蓋散熱孔朝下平放免支撐。',
        '用電烙鐵將 4 顆 M3 熱熔銅螺母壓入四角螺柱孔。',
        '將 LED 驅動板或 PCB 鎖上內部支撐柱，蓋上散熱上蓋鎖緊 M3 螺絲。',
      ] : [
        'Print settings: ' + mat.id + ', 0.2mm layers, 3 walls, 25% infill (' + mat.nozzleC + ' / ' + mat.bedC + '), print lid flat without supports.',
        'Install 4× M3 heat-set brass inserts into corner bosses.',
        'Mount PCB onto internal standoffs and secure lid with M3 screws.',
      ],
  };
}

function buildSpurGear(p: ParamValues): CadAssembly {
  const Z = Math.round(p.teeth ?? 20);
  const m = p.module ?? 2.5;
  const bore = p.bore ?? 8;
  const gt = p.gearThick ?? 12;
  const bt = p.bracketThick ?? 5;

  const pitchR = (Z * m) / 2;
  const outerR = pitchR + m * 0.95;
  const rootR = Math.max(bore / 2 + 4, pitchR - m * 1.15);

  const gearShape = new THREE.Shape();
  const stepA = (Math.PI * 2) / Z;
  for (let i = 0; i < Z; i++) {
    const a0 = i * stepA;
    const a1 = a0 + stepA * 0.20, a2 = a0 + stepA * 0.34, a3 = a0 + stepA * 0.62, a4 = a0 + stepA * 0.76;
    const p0x = Math.cos(a0) * rootR, p0y = Math.sin(a0) * rootR;
    if (i === 0) gearShape.moveTo(p0x, p0y); else gearShape.lineTo(p0x, p0y);
    gearShape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    gearShape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    gearShape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    gearShape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  gearShape.closePath();
  const boreHole = new THREE.Path(); boreHole.absarc(0, 0, bore / 2, 0, Math.PI * 2, true); gearShape.holes.push(boreHole);
  const gearGeo = extrudeProfile(gearShape, gt, 0.4);

  const hubR = Math.min(rootR * 0.78, bore / 2 + 9);
  const hubShape = new THREE.Shape(); hubShape.absarc(0, 0, hubR, 0, Math.PI * 2, false);
  const hubHole = new THREE.Path(); hubHole.absarc(0, 0, bore / 2, 0, Math.PI * 2, true); hubShape.holes.push(hubHole);
  const hubGeo = extrudeProfile(hubShape, gt * 0.55, 0.4);
  const keyGeo = new THREE.BoxGeometry(Math.max(2.5, bore * 0.25), Math.max(2.5, bore * 0.25), gt * 1.35, 2, 2, 4);

  const bSize = Math.max(56, outerR * 1.65);
  const lShape = new THREE.Shape();
  lShape.moveTo(0, 0); lShape.lineTo(bSize * 0.78, 0); lShape.lineTo(bSize * 0.78, bt); lShape.lineTo(bt, bt); lShape.lineTo(bt, bSize); lShape.lineTo(0, bSize); lShape.closePath();
  const bracketGeo = extrudeProfile(lShape, bSize, 0.5);
  bracketGeo.rotateY(Math.PI / 2);
  bracketGeo.translate(0, -bSize * 0.5, -gt * 0.5 - bt - 10);
  const boltGeo = new THREE.CylinderGeometry(2.8, 2.8, 8, 12, 1);

  const parts: CadPartSpec[] = [
    { id: 'spur_gear', nameZh: '漸開線正齒輪 (' + Z + 'T · M' + m + ')', nameEn: 'Spur Gear (' + Z + 'T · M' + m + ')', geometry: gearGeo, color: 0xf59e0b, metalness: 0.45, roughness: 0.3, explodeOffset: [0, 0, 32], position: [0, 0, 6] },
    { id: 'hub', nameZh: '階梯輪轂軸套', nameEn: 'Stepped Hub Collar', geometry: hubGeo, color: 0x64748b, metalness: 0.65, roughness: 0.28, explodeOffset: [0, 0, 52], position: [0, 0, 6 + gt * 0.72] },
    { id: 'key', nameZh: '傳動平鍵', nameEn: 'Keyway Steel Key', geometry: keyGeo, color: 0x38bdf8, metalness: 0.9, roughness: 0.18, explodeOffset: [0, 18, 42], position: [0, bore / 2 + 0.6, 6 + gt * 0.2] },
    { id: 'bracket', nameZh: 'L 型馬達固定支架', nameEn: 'L-Shaped Motor Bracket', geometry: bracketGeo, color: 0x334155, metalness: 0.35, roughness: 0.42, explodeOffset: [0, -16, -24], position: [0, 0, 0] },
  ];

  const bx = bSize * 0.32, bz = -gt * 0.5 - bt - 10 + bSize * 0.46;
  [[-bx, bz], [bx, bz], [-bx, bz - bSize * 0.28], [bx, bz - bSize * 0.28]].forEach(([x, z], i) => {
    parts.push({ id: 'bolt_' + i, nameZh: 'M5 固定螺栓 #' + (i + 1), nameEn: 'M5 Mounting Bolt #' + (i + 1), geometry: boltGeo.clone(), color: 0xe2e8f0, metalness: 0.88, roughness: 0.22, explodeOffset: [x * 0.15, 22, -24], position: [x, -bSize * 0.5 + bt + 2, z] });
  });

  const loadPoint = new THREE.Vector3(outerR, 0, 6);
  const anchorPoint = new THREE.Vector3(0, -bSize * 0.5 + bt, -gt * 0.5 - bt - 10);

  const calcStress = (loadKg: number, mat: MaterialSpec): StressMetrics => {
    const Ft = loadKg * 9.81;
    const Y = 0.28 + 0.12 * Math.min(1, (Z - 12) / 24);
    const toothStress = (Ft / Math.max(0.5, gt * m * Y)) * 2.2;
    const bracketStress = (Ft * (bSize * 0.55) * 6) / Math.max(1, bSize * bt * bt);
    const peakMpa = Math.max(toothStress, bracketStress);
    const E = mat.modulusGpa * 1000;
    const defl = (Ft * Math.pow(bSize * 0.5, 3)) / Math.max(1, (3 * E * (bSize * Math.pow(bt, 3))) / 12);
    return makeMetrics(peakMpa, mat, defl);
  };

  const dxfEntities: DxfEntity[] = [
    { type: 'circle', x: 0, y: 0, r: outerR, layer: 'GEAR_OUTER' },
    { type: 'circle', x: 0, y: 0, r: pitchR, layer: 'PITCH_CIRCLE' },
    { type: 'circle', x: 0, y: 0, r: rootR, layer: 'ROOT_CIRCLE' },
    { type: 'circle', x: 0, y: 0, r: bore / 2, layer: 'BORE' },
    { type: 'rect', x: outerR + 15, y: -bSize / 2, w: bSize, h: bSize, layer: 'BRACKET' },
  ];

  const pyScript = [
    '# Robot Kitchen 3D Studio — Parametric build123d Script',
    '# Model: Spur Gear & Motor Bracket (' + Z + 'T, Module ' + m + ')',
    'from build123d import *',
    'teeth = ' + Z,
    'module = ' + m,
    'bore_d = ' + bore,
    'gear_thick = ' + gt,
    'bracket_thick = ' + bt,
    'pitch_r = teeth * module / 2',
    'with BuildPart() as gear:',
    '    Cylinder(radius=pitch_r + module, height=gear_thick)',
    '    Cylinder(radius=bore_d / 2, height=gear_thick + 2, mode=Mode.SUBTRACT)',
    'export_step(gear.part, "rk_spur_gear_bracket.step")',
    'export_stl(gear.part, "rk_spur_gear_bracket.stl")',
  ].join('\n');

  return {
    parts, loadPoint, anchorPoint, calcStress, dxfEntities, pyScript,
    bom: (lang: Lang, massG: number, mat: MaterialSpec) =>
      lang === 'zh' ? [
        { part: '正齒輪 ' + Z + 'T (模數 ' + m + 'mm, 孔 Ø' + bore + 'mm)', qty: '1 顆', spec: mat.id + ' · 約 ' + massG.toFixed(0) + ' g', source: '3D 列印 / CNC' },
        { part: 'L 型馬達支架', qty: '1 件', spec: '厚 ' + bt + 'mm', source: '3D 列印 / 鋁板' },
        { part: 'M5 × 12mm 固定螺栓', qty: '4 顆', spec: '12.9 級合金鋼', source: '五金標準件' },
        { part: '傳動平鍵', qty: '1 支', spec: '配合軸孔鍵槽', source: '五金標準件' },
      ] : [
        { part: 'Spur Gear ' + Z + 'T (Mod ' + m + 'mm, Bore Ø' + bore + 'mm)', qty: '1 pc', spec: mat.id + ' · ~' + massG.toFixed(0) + ' g', source: '3D Print / CNC' },
        { part: 'L-Shaped Motor Bracket', qty: '1 pc', spec: bt + 'mm thick', source: '3D Print / CNC' },
        { part: 'M5 × 12mm Mounting Bolts', qty: '4 pcs', spec: 'Grade 12.9 Steel', source: 'Hardware' },
        { part: 'Drive Keyway Key', qty: '1 pc', spec: 'Matched to bore', source: 'Hardware' },
      ],
    steps: (lang: Lang, mat: MaterialSpec) =>
      lang === 'zh' ? [
        '列印建議：' + mat.id + '，0.16mm 精細層高、5 圈外壁、50% 填充（' + mat.nozzleC + ' / ' + mat.bedC + '），確保齒面精度與強度。',
        '齒輪平放於列印床，L 型支架側放以強化彎折角受力。',
        '將平鍵置入馬達軸鍵槽，套上齒輪與輪轂後以 M5 螺栓鎖固馬達支架。',
      ] : [
        'Print settings: ' + mat.id + ', 0.16mm fine layers, 5 walls, 50% infill (' + mat.nozzleC + ' / ' + mat.bedC + ').',
        'Print gear flat on bed; orient L-bracket on its side to reinforce the 90° bend.',
        'Seat drive key on motor shaft, press-fit gear + hub, and bolt bracket with 4× M5 screws.',
      ],
  };
}

export function buildCadAssembly(id: CadModelId, params: ParamValues): CadAssembly {
  switch (id) {
    case 'magsafe': return buildMagSafe(params);
    case 'headphone': return buildHeadphoneClamp(params);
    case 'enclosure': return buildEnclosure(params);
    case 'gear': return buildSpurGear(params);
  }
}
