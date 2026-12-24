import * as THREE from 'three';
import { ModifierStackState } from '../types';

export const DEFAULT_MODIFIERS: ModifierStackState = {
  bend: { enabled: false, angle: 35, axis: 'Y' },
  twist: { enabled: false, angle: 45, axis: 'Y' },
  taper: { enabled: false, amount: 0.35, curve: 0.0 },
  noise: { enabled: false, strength: 2.5, scale: 0.07 },
};

export function hasActiveModifiers(stack: ModifierStackState): boolean {
  return (
    (stack.bend.enabled && Math.abs(stack.bend.angle) > 0.1) ||
    (stack.twist.enabled && Math.abs(stack.twist.angle) > 0.1) ||
    (stack.taper.enabled && Math.abs(stack.taper.amount) > 0.005) ||
    (stack.noise.enabled && stack.noise.strength > 0.05)
  );
}

/**
 * Deterministic 3D smooth trig noise for 3ds Max Noise Modifier
 */
function smoothNoise3D(x: number, y: number, z: number): [number, number, number] {
  const nx = Math.sin(x * 1.7 + y * 2.3) * Math.cos(z * 1.9 - x * 0.8);
  const ny = Math.sin(y * 1.9 + z * 2.1) * Math.cos(x * 1.6 + y * 0.7);
  const nz = Math.sin(z * 1.5 + x * 2.5) * Math.cos(y * 1.8 - z * 0.9);
  return [nx, ny, nz];
}

/**
 * Applies the 3ds Max Modifier Stack (Bend -> Twist -> Taper -> Noise) non-destructively
 * from a base Float32Array of vertex positions into the target BufferGeometry.
 */
export function applyModifierStack(
  geo: THREE.BufferGeometry,
  basePositions: Float32Array,
  stack: ModifierStackState,
  bounds?: { min: THREE.Vector3; max: THREE.Vector3 }
): void {
  const pos = geo.attributes.position;
  if (!pos || pos.count * 3 !== basePositions.length) return;

  const out = pos.array as Float32Array;
  out.set(basePositions);

  if (!hasActiveModifiers(stack)) {
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return;
  }

  // Compute bounding box from basePositions if not supplied
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  if (bounds) {
    minX = bounds.min.x; minY = bounds.min.y; minZ = bounds.min.z;
    maxX = bounds.max.x; maxY = bounds.max.y; maxZ = bounds.max.z;
  } else {
    for (let i = 0; i < out.length; i += 3) {
      const x = out[i], y = out[i + 1], z = out[i + 2];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  }

  const spanX = Math.max(1e-3, maxX - minX);
  const spanY = Math.max(1e-3, maxY - minY);
  const spanZ = Math.max(1e-3, maxZ - minZ);
  const midX = (minX + maxX) * 0.5;
  const midY = (minY + maxY) * 0.5;
  const midZ = (minZ + maxZ) * 0.5;

  const bendRad = (stack.bend.angle * Math.PI) / 180;
  const twistRad = (stack.twist.angle * Math.PI) / 180;

  for (let i = 0; i < out.length; i += 3) {
    let x = out[i];
    let y = out[i + 1];
    let z = out[i + 2];

    // 1. BEND Modifier (true circular arc bending)
    if (stack.bend.enabled && Math.abs(bendRad) > 1e-3) {
      if (stack.bend.axis === 'Y') {
        const R = spanY / bendRad;
        const theta = ((y - midY) / spanY) * bendRad;
        const rx = x - midX;
        const newX = midX + R - (R - rx) * Math.cos(theta);
        const newY = midY + (R - rx) * Math.sin(theta);
        x = newX;
        y = newY;
      } else if (stack.bend.axis === 'X') {
        const R = spanX / bendRad;
        const theta = ((x - midX) / spanX) * bendRad;
        const ry = y - midY;
        const newY = midY + R - (R - ry) * Math.cos(theta);
        const newX = midX + (R - ry) * Math.sin(theta);
        x = newX;
        y = newY;
      } else {
        const R = spanZ / bendRad;
        const theta = ((z - midZ) / spanZ) * bendRad;
        const ry = y - midY;
        const newY = midY + R - (R - ry) * Math.cos(theta);
        const newZ = midZ + (R - ry) * Math.sin(theta);
        y = newY;
        z = newZ;
      }
    }

    // 2. TWIST Modifier (axial rotation along axis)
    if (stack.twist.enabled && Math.abs(twistRad) > 1e-3) {
      if (stack.twist.axis === 'Y') {
        const t = (y - midY) / spanY;
        const a = t * twistRad;
        const c = Math.cos(a), s = Math.sin(a);
        const rx = x - midX, rz = z - midZ;
        x = midX + rx * c - rz * s;
        z = midZ + rx * s + rz * c;
      } else if (stack.twist.axis === 'X') {
        const t = (x - midX) / spanX;
        const a = t * twistRad;
        const c = Math.cos(a), s = Math.sin(a);
        const ry = y - midY, rz = z - midZ;
        y = midY + ry * c - rz * s;
        z = midZ + ry * s + rz * c;
      } else {
        const t = (z - midZ) / spanZ;
        const a = t * twistRad;
        const c = Math.cos(a), s = Math.sin(a);
        const rx = x - midX, ry = y - midY;
        x = midX + rx * c - ry * s;
        y = midY + rx * s + ry * c;
      }
    }

    // 3. TAPER Modifier (radial scaling along Y height)
    if (stack.taper.enabled && Math.abs(stack.taper.amount) > 1e-3) {
      const t = (y - minY) / spanY; // 0 at bottom, 1 at top
      const curveTerm = stack.taper.curve * 4 * t * (1 - t);
      const scale = Math.max(0.15, 1 + stack.taper.amount * t + curveTerm);
      x = midX + (x - midX) * scale;
      z = midZ + (z - midZ) * scale;
    }

    // 4. NOISE Modifier (organic 3D displacement)
    if (stack.noise.enabled && stack.noise.strength > 0.05) {
      const sc = stack.noise.scale;
      const [nx, ny, nz] = smoothNoise3D(x * sc, y * sc, z * sc);
      x += nx * stack.noise.strength;
      y += ny * stack.noise.strength;
      z += nz * stack.noise.strength;
    }

    out[i] = x;
    out[i + 1] = y;
    out[i + 2] = z;
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}
