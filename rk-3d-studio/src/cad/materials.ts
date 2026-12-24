import * as THREE from 'three';
import { MaterialId, MaterialSpec } from '../types';

export const MATERIALS: Record<MaterialId, MaterialSpec> = {
  PLA: {
    id: 'PLA',
    nameZh: 'PLA 標準線材',
    nameEn: 'PLA Standard',
    densityGcm3: 1.24,
    yieldMpa: 50,
    modulusGpa: 3.5,
    costPerKgUsd: 20,
    nozzleC: '205–215°C',
    bedC: '60°C',
    color: '#60a5fa',
  },
  PETG: {
    id: 'PETG',
    nameZh: 'PETG 工程耐候',
    nameEn: 'PETG Functional',
    densityGcm3: 1.27,
    yieldMpa: 48,
    modulusGpa: 2.1,
    costPerKgUsd: 24,
    nozzleC: '235–245°C',
    bedC: '80°C',
    color: '#34d399',
  },
  ABS: {
    id: 'ABS',
    nameZh: 'ABS 耐熱機構',
    nameEn: 'ABS Tough',
    densityGcm3: 1.04,
    yieldMpa: 42,
    modulusGpa: 2.3,
    costPerKgUsd: 22,
    nozzleC: '245–260°C',
    bedC: '100°C',
    color: '#f59e0b',
  },
  ALU6061: {
    id: 'ALU6061',
    nameZh: '鋁合金 6061 (CNC)',
    nameEn: 'Aluminum 6061 (CNC)',
    densityGcm3: 2.70,
    yieldMpa: 276,
    modulusGpa: 68.9,
    costPerKgUsd: 45,
    nozzleC: 'CNC 3-Axis',
    bedC: 'Anodized',
    color: '#cbd5e1',
  },
};

/**
 * Generates an authentic ZBrush-style spherical MatCap texture on an offscreen canvas.
 * Zero external image dependencies, crisp shading on desktop & mobile WebGL.
 */
export function createMatCapTexture(kind: 'redwax' | 'grayclay'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2;

  // Base fill
  ctx.fillStyle = kind === 'redwax' ? '#3a100c' : '#2a2e35';
  ctx.fillRect(0, 0, size, size);

  if (kind === 'redwax') {
    // Classic ZBrush Red Wax: warm terracotta subsurface core + deep crimson rim + soft warm specular
    const baseGrad = ctx.createRadialGradient(cx * 0.78, cy * 0.72, r * 0.05, cx, cy, r);
    baseGrad.addColorStop(0.0, '#e57b5b');
    baseGrad.addColorStop(0.28, '#c94c34');
    baseGrad.addColorStop(0.58, '#972c1e');
    baseGrad.addColorStop(0.84, '#621912');
    baseGrad.addColorStop(1.0, '#3e0e0b');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm subsurface rim glow (bottom-right)
    const rimGrad = ctx.createRadialGradient(cx * 1.28, cy * 1.32, r * 0.05, cx * 1.15, cy * 1.2, r * 0.72);
    rimGrad.addColorStop(0.0, 'rgba(255, 130, 88, 0.38)');
    rimGrad.addColorStop(0.5, 'rgba(210, 65, 38, 0.14)');
    rimGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Soft waxy key specular (top-left)
    const specGrad = ctx.createRadialGradient(cx * 0.66, cy * 0.56, 2, cx * 0.66, cy * 0.56, r * 0.38);
    specGrad.addColorStop(0.0, 'rgba(255, 228, 206, 0.65)');
    specGrad.addColorStop(0.35, 'rgba(255, 175, 140, 0.25)');
    specGrad.addColorStop(1.0, 'rgba(255, 140, 100, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Classic ZBrush / Mudbox Gray Clay MatCap
    const baseGrad = ctx.createRadialGradient(cx * 0.76, cy * 0.7, r * 0.05, cx, cy, r);
    baseGrad.addColorStop(0.0, '#d8dee6');
    baseGrad.addColorStop(0.35, '#a6b0bd');
    baseGrad.addColorStop(0.68, '#6e7886');
    baseGrad.addColorStop(0.88, '#464e5a');
    baseGrad.addColorStop(1.0, '#2c323b');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const specGrad = ctx.createRadialGradient(cx * 0.64, cy * 0.54, 2, cx * 0.64, cy * 0.54, r * 0.32);
    specGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.55)');
    specGrad.addColorStop(0.45, 'rgba(225, 235, 245, 0.16)');
    specGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Blue -> Cyan -> Green -> Yellow -> Red FEA stress heatmap color ramp
 */
export function stressToColor(t: number, out: THREE.Color): THREE.Color {
  const v = Math.max(0, Math.min(1, t));
  if (v < 0.25) {
    const k = v / 0.25;
    out.setRGB(0.08 * (1 - k), 0.32 + 0.58 * k, 0.92);
  } else if (v < 0.5) {
    const k = (v - 0.25) / 0.25;
    out.setRGB(0.08 * k, 0.9, 0.92 * (1 - k) + 0.25 * k);
  } else if (v < 0.75) {
    const k = (v - 0.5) / 0.25;
    out.setRGB(0.08 + 0.9 * k, 0.9 - 0.05 * k, 0.25 * (1 - k));
  } else {
    const k = (v - 0.75) / 0.25;
    out.setRGB(0.98, 0.85 * (1 - k) + 0.12 * k, 0.08 * k);
  }
  return out;
}

/**
 * Signed tetrahedral volume of a closed triangle mesh (in mm^3 -> returns cm^3)
 */
export function computeGeometryVolumeCm3(geo: THREE.BufferGeometry): number {
  const pos = geo.attributes.position;
  if (!pos) return 0;
  const idx = geo.index;
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const cross = new THREE.Vector3();
  let vol = 0;

  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      v0.fromBufferAttribute(pos, idx.getX(i));
      v1.fromBufferAttribute(pos, idx.getX(i + 1));
      v2.fromBufferAttribute(pos, idx.getX(i + 2));
      cross.crossVectors(v1, v2);
      vol += v0.dot(cross) / 6.0;
    }
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      v0.fromBufferAttribute(pos, i);
      v1.fromBufferAttribute(pos, i + 1);
      v2.fromBufferAttribute(pos, i + 2);
      cross.crossVectors(v1, v2);
      vol += v0.dot(cross) / 6.0;
    }
  }
  return Math.abs(vol) / 1000; // mm^3 -> cm^3
}
