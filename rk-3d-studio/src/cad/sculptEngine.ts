import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CadPartSpec, SculptBrush } from '../types';

/** Welds shared vertices so sculpting never tears seams. Returns indexed geometry. */
export function weldGeometry(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const cleaned = geo.index ? geo.toNonIndexed() : geo.clone();
  cleaned.deleteAttribute('uv');
  cleaned.deleteAttribute('normal');
  cleaned.deleteAttribute('color');
  const welded = mergeVertices(cleaned, 1e-4);
  welded.computeVertexNormals();
  return welded;
}

/** Uniform, pole-free icosphere (clean triangles everywhere). */
function icosphere(radius: number, detail: number): THREE.BufferGeometry {
  return weldGeometry(new THREE.IcosahedronGeometry(radius, detail));
}

/** High-resolution uniform Clay Sphere (~10k verts) */
export function createClaySphereGeometry(): THREE.BufferGeometry {
  return icosphere(40, 30);
}

/** Uniform Organic Torus */
export function createOrganicTorusGeometry(): THREE.BufferGeometry {
  const raw = new THREE.TorusGeometry(32, 14, 56, 104);
  return weldGeometry(raw);
}

/**
 * Character Bust Base built on a uniform icosphere (no polar pinching),
 * shaped into head, brow, eye sockets, nose, cheeks, jaw, neck & shoulders.
 */
export function createBustGeometry(): THREE.BufferGeometry {
  const geo = icosphere(1, 30);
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

    // Head proportions blended in smoothly from the jaw line (uy = -0.02)
    // instead of switching on abruptly at uy = 0.05, which zig-zagged across
    // icosphere triangles and left a serrated rim around the jaw.
    {
      const hbRaw = Math.min(1, Math.max(0, (uy + 0.02) / 0.2));
      const hb = hbRaw * hbRaw * (3 - 2 * hbRaw);
      if (hb > 0) {
        const headT = Math.min(1, Math.max(0, (uy - 0.05) / 0.95));
        const widthScale = 0.78 + 0.28 * Math.sin(headT * Math.PI * 0.85);
        const depthScale = 0.82 + 0.22 * Math.sin(headT * Math.PI * 0.9);
        x *= 1 + (widthScale - 1) * hb;
        z *= 1 + (depthScale - 1) * hb;
        if (uz < 0) z -= Math.abs(uz) * 5.5 * Math.sin(headT * Math.PI) * hb;
      }
    }

    if (uy > -0.18 && uy < 0.35) {
      const chin = gaussian(ux, uy - 0.06, uz - 0.92, 0.24, 0.14, 0.35);
      z += chin * 5.8;
      y -= chin * 2.2;
    }

    // Neck pinch is a smooth Gaussian; applied everywhere (it fades to ~0 outside
    // the neck) so no hard uy window zig-zags across icosphere triangles.
    {
      const neckCenter = -0.24;
      const neckPinch = Math.exp(-Math.pow((uy - neckCenter) / 0.18, 2));
      const factor = 1 - 0.56 * neckPinch;
      x *= factor;
      z *= factor * 0.96;
      if (uz > 0.1) {
        const scm = gaussian(Math.abs(ux) - 0.32, uy + 0.26, uz - 0.7, 0.22, 0.18, 0.45);
        z += scm * 1.8;
      }
    }

    if (uy < -0.30) {
      const shT = Math.min(1, (-0.30 - uy) / 0.55);
      // Smooth blend from the neck into the shoulders: the old hard step
      // (z scale jumping 1 -> 0.52 at uy = -0.30) zig-zagged across icosphere
      // triangles and produced a serrated collar under the jaw.
      const blendRaw = Math.min(1, (-0.30 - uy) / 0.16);
      const blend = blendRaw * blendRaw * (3 - 2 * blendRaw);
      const shoulderSpread = 1 + 1.15 * Math.sin(shT * Math.PI * 0.72);
      const zScale = 0.52 + 0.38 * Math.sin(shT * Math.PI * 0.8);
      x *= 1 + (shoulderSpread - 1) * blend;
      z *= 1 + (zScale - 1) * blend;
      if (y < -36) {
        y = -36 - (y + 36) * 0.12;
      }
    }

    if (uz > 0.15) {
      const brow = gaussian(ux, uy - 0.46, uz - 0.85, 0.52, 0.075, 0.35);
      z += brow * 3.8;
      const eyeL = gaussian(ux - 0.26, uy - 0.36, uz - 0.88, 0.17, 0.085, 0.30);
      const eyeR = gaussian(ux + 0.26, uy - 0.36, uz - 0.88, 0.17, 0.085, 0.30);
      z -= (eyeL + eyeR) * 4.4;
      const noseBridge = gaussian(ux, uy - 0.31, uz - 0.92, 0.095, 0.13, 0.35);
      const noseTip = gaussian(ux, uy - 0.22, uz - 0.95, 0.11, 0.065, 0.32);
      z += noseBridge * 4.2 + noseTip * 5.2;
      const cheekL = gaussian(ux - 0.42, uy - 0.26, uz - 0.78, 0.22, 0.11, 0.35);
      const cheekR = gaussian(ux + 0.42, uy - 0.26, uz - 0.78, 0.22, 0.11, 0.35);
      z += (cheekL + cheekR) * 3.0;
      x += (cheekL - cheekR) * 2.2;
      const upperLip = gaussian(ux, uy - 0.14, uz - 0.94, 0.20, 0.042, 0.28);
      const lowerLip = gaussian(ux, uy - 0.09, uz - 0.94, 0.17, 0.042, 0.28);
      const mouthLine = gaussian(ux, uy - 0.115, uz - 0.95, 0.21, 0.018, 0.25);
      z += upperLip * 2.8 + lowerLip * 2.4 - mouthLine * 2.2;
    }

    const earL = gaussian(ux - 0.96, uy - 0.30, uz + 0.04, 0.16, 0.12, 0.14);
    const earR = gaussian(ux + 0.96, uy - 0.30, uz + 0.04, 0.16, 0.12, 0.14);
    x += (earL - earR) * 4.2;

    pos.setXYZ(i, x, y + 6, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Safe vertex cap for subdivision on mobile. */
export const SUBDIVIDE_VERTEX_CAP = 25000;

/** Midpoint (1 -> 4) triangle subdivision of an indexed, welded mesh. */
export function subdivideMidpoint(geo: THREE.BufferGeometry): THREE.BufferGeometry | null {
  const idx = geo.index;
  if (!idx) return null;
  const triCount = idx.count / 3;
  if ((geo.attributes.position.count + idx.count) > SUBDIVIDE_VERTEX_CAP * 1.6) return null;
  const pos = geo.attributes.position;
  const out: number[] = [];
  for (let i = 0; i < pos.count; i++) out.push(pos.getX(i), pos.getY(i), pos.getZ(i));
  const midCache = new Map<number, number>();
  const mid = (a: number, b: number) => {
    const key = a < b ? a * 4294967296 + b : b * 4294967296 + a;
    const c = midCache.get(key);
    if (c !== undefined) return c;
    const id = out.length / 3;
    out.push((pos.getX(a) + pos.getX(b)) / 2, (pos.getY(a) + pos.getY(b)) / 2, (pos.getZ(a) + pos.getZ(b)) / 2);
    midCache.set(key, id);
    return id;
  };
  const newIdx: number[] = [];
  for (let t = 0; t < triCount; t++) {
    const a = idx.getX(t * 3), b = idx.getX(t * 3 + 1), c = idx.getX(t * 3 + 2);
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    newIdx.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.setIndex(out.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(newIdx, 1) : new THREE.Uint16BufferAttribute(newIdx, 1));
  g.computeVertexNormals();
  return g;
}

/** Simple midpoint subdivision for non-uniform CAD inputs (kept for CAD -> sculpt). */
function subdivideNonIndexed(geo: THREE.BufferGeometry, iterations: number): THREE.BufferGeometry {
  let current = geo.index ? geo.toNonIndexed() : geo.clone();
  for (let iter = 0; iter < iterations; iter++) {
    const pos = current.attributes.position;
    if (pos.count > 48000) break;
    const next = new Float32Array(pos.count * 4 * 3);
    let ptr = 0;
    for (let i = 0; i < pos.count; i += 3) {
      const ax = pos.getX(i), ay = pos.getY(i), az = pos.getZ(i);
      const bx = pos.getX(i + 1), by = pos.getY(i + 1), bz = pos.getZ(i + 1);
      const cx = pos.getX(i + 2), cy = pos.getY(i + 2), cz = pos.getZ(i + 2);
      const abx = (ax + bx) * 0.5, aby = (ay + by) * 0.5, abz = (az + bz) * 0.5;
      const bcx = (bx + cx) * 0.5, bcy = (by + cy) * 0.5, bcz = (bz + cz) * 0.5;
      const cax = (cx + ax) * 0.5, cay = (cy + ay) * 0.5, caz = (cz + az) * 0.5;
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

/** Vertex neighbor adjacency (works for indexed and non-indexed meshes). */
export function buildAdjacency(geo: THREE.BufferGeometry): number[][] {
  const count = geo.attributes.position.count;
  const adj: Set<number>[] = Array.from({ length: count }, () => new Set<number>());
  const idx = geo.index;
  const triCount = idx ? idx.count / 3 : count / 3;
  for (let t = 0; t < triCount; t++) {
    const a = idx ? idx.getX(t * 3) : t * 3;
    const b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    adj[a].add(b); adj[a].add(c);
    adj[b].add(a); adj[b].add(c);
    adj[c].add(a); adj[c].add(b);
  }
  return adj.map((s) => Array.from(s));
}

/** ZBrush-style smooth falloff: (1 - r^2)^2, flat at the center, zero slope at the edge. */
function brushFalloff(d: number, radius: number): number {
  const t = d / radius;
  if (t >= 1) return 0;
  const k = 1 - t * t;
  return k * k;
}

interface Center { p: THREE.Vector3; n: THREE.Vector3 }

function centersFor(hit: THREE.Vector3, normal: THREE.Vector3, symmetryX: boolean): Center[] {
  const cs: Center[] = [{ p: hit.clone(), n: normal.clone().normalize() }];
  if (symmetryX && Math.abs(hit.x) > 0.3) {
    cs.push({ p: new THREE.Vector3(-hit.x, hit.y, hit.z), n: new THREE.Vector3(-normal.x, normal.y, normal.z).normalize() });
  }
  return cs;
}

/** Area-free average vertex normal of the surface inside the brush radius around a center. */
function averageNormal(geo: THREE.BufferGeometry, c: THREE.Vector3, radius: number, fallback: THREE.Vector3): THREE.Vector3 {
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const r2 = radius * radius;
  let sx = 0, sy = 0, sz = 0, n = 0;
  for (let i = 0; i < pos.count; i++) {
    const dx = pos.getX(i) - c.x, dy = pos.getY(i) - c.y, dz = pos.getZ(i) - c.z;
    if (dx * dx + dy * dy + dz * dz >= r2) continue;
    sx += nrm.getX(i); sy += nrm.getY(i); sz += nrm.getZ(i); n++;
  }
  const out = new THREE.Vector3(sx, sy, sz);
  if (n === 0 || out.lengthSq() < 1e-8) return fallback.clone().normalize();
  out.normalize();
  if (out.dot(fallback) < 0) out.negate();
  return out;
}

/** Light Laplacian relaxation restricted to vertices inside the brush, keeps clay smooth. */
function relaxInside(
  geo: THREE.BufferGeometry,
  adjacency: number[][],
  centers: Center[],
  radius: number,
  lambda: number,
  tangentOnly: boolean
) {
  const pos = geo.attributes.position;
  const arr = pos.array as Float32Array;
  const src = new Float32Array(arr);
  const r2 = radius * radius;
  const nrm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const vx = src[i * 3], vy = src[i * 3 + 1], vz = src[i * 3 + 2];
    let w = 0;
    for (const c of centers) {
      const dx = vx - c.p.x, dy = vy - c.p.y, dz = vz - c.p.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < r2) w = Math.max(w, brushFalloff(Math.sqrt(d2), radius));
    }
    if (w <= 0) continue;
    const nb = adjacency[i];
    if (!nb || nb.length === 0) continue;
    let ax = 0, ay = 0, az = 0;
    for (let j = 0; j < nb.length; j++) { const k = nb[j] * 3; ax += src[k]; ay += src[k + 1]; az += src[k + 2]; }
    const inv = 1 / nb.length;
    let lx = ax * inv - vx, ly = ay * inv - vy, lz = az * inv - vz;
    if (tangentOnly && nrm) {
      const nx = nrm.getX(i), ny = nrm.getY(i), nz = nrm.getZ(i);
      const dn = lx * nx + ly * ny + lz * nz;
      lx -= dn * nx; ly -= dn * ny; lz -= dn * nz;
    }
    const k = lambda * w;
    arr[i * 3] = vx + lx * k;
    arr[i * 3 + 1] = vy + ly * k;
    arr[i * 3 + 2] = vz + lz * k;
  }
  pos.needsUpdate = true;
}

export interface DabOptions {
  /** dab spacing factor relative to radius (used by caller) */
}

/**
 * Applies one ZBrush-style brush dab (with optional X symmetry).
 * Clay / Carve / Inflate use the averaged surface normal, smooth falloff,
 * clamped per-dab displacement and a light relaxation so the clay stays smooth.
 */
export function applySculptDab(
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
  if (brush === 'move') return; // handled by applyMoveGrab

  const centers = centersFor(hitLocal, normalLocal, symmetryX);
  const r2 = radius * radius;
  const arr = pos.array as Float32Array;
  const snapshot = brush === 'smooth' || brush === 'flatten' ? new Float32Array(arr) : null;

  // Per-dab displacement, clamped so a single dab can never spike the surface.
  const maxStep = radius * 0.06;
  const baseStep = Math.min(maxStep, strength * radius * 0.07);

  for (const c of centers) {
    const avgN = brush === 'clay' || brush === 'carve' || brush === 'inflate'
      ? averageNormal(geo, c.p, radius, c.n)
      : c.n.clone().normalize();
    const nx = avgN.x, ny = avgN.y, nz = avgN.z;

    for (let i = 0; i < pos.count; i++) {
      const vx = arr[i * 3], vy = arr[i * 3 + 1], vz = arr[i * 3 + 2];
      const dx = vx - c.p.x, dy = vy - c.p.y, dz = vz - c.p.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= r2) continue;
      const falloff = brushFalloff(Math.sqrt(d2), radius);

      if (brush === 'clay') {
        // Clay Buildup: lift toward a plane slightly above the surface along the average normal
        const h = dx * nx + dy * ny + dz * nz;
        const target = radius * 0.08;
        let delta = (target - h) * falloff * Math.min(1, strength * 0.55);
        delta = Math.max(-baseStep, Math.min(baseStep * 1.2, delta + baseStep * falloff * 0.6));
        arr[i * 3] = vx + nx * delta;
        arr[i * 3 + 1] = vy + ny * delta;
        arr[i * 3 + 2] = vz + nz * delta;
      } else if (brush === 'carve') {
        const delta = Math.min(maxStep, baseStep * 0.9) * falloff;
        arr[i * 3] = vx - nx * delta;
        arr[i * 3 + 1] = vy - ny * delta;
        arr[i * 3 + 2] = vz - nz * delta;
      } else if (brush === 'inflate') {
        // Inflate along the averaged normal (not divergent per-vertex normals) -> round organic bulges
        const delta = baseStep * falloff;
        arr[i * 3] = vx + nx * delta;
        arr[i * 3 + 1] = vy + ny * delta;
        arr[i * 3 + 2] = vz + nz * delta;
      } else if (brush === 'flatten' && snapshot) {
        const sx = snapshot[i * 3], sy = snapshot[i * 3 + 1], sz = snapshot[i * 3 + 2];
        const dist = (sx - c.p.x) * nx + (sy - c.p.y) * ny + (sz - c.p.z) * nz;
        const k = Math.min(1, falloff * strength * 0.6);
        arr[i * 3] = sx - nx * dist * k;
        arr[i * 3 + 1] = sy - ny * dist * k;
        arr[i * 3 + 2] = sz - nz * dist * k;
      } else if (brush === 'smooth' && snapshot) {
        const nb = adjacency[i];
        if (nb && nb.length > 0) {
          let ax = 0, ay = 0, az = 0;
          for (let j = 0; j < nb.length; j++) { const k = nb[j] * 3; ax += snapshot[k]; ay += snapshot[k + 1]; az += snapshot[k + 2]; }
          const inv = 1 / nb.length;
          const k = Math.min(0.85, falloff * strength * 0.7);
          arr[i * 3] = vx + (ax * inv - vx) * k;
          arr[i * 3 + 1] = vy + (ay * inv - vy) * k;
          arr[i * 3 + 2] = vz + (az * inv - vz) * k;
        }
      }
    }
  }

  pos.needsUpdate = true;
  if (brush === 'clay' || brush === 'inflate') {
    geo.computeVertexNormals();
    relaxInside(geo, adjacency, centers, radius, brush === 'inflate' ? 0.14 : 0.1, true);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

/** Backwards-compatible alias. */
export const applySculptStroke = applySculptDab;

export interface GrabState {
  indices: Int32Array;
  weights: Float32Array;
  origin: Float32Array; // xyz per grabbed vertex at grab start
  mirrored?: Uint8Array; // 1 if the vertex belongs to the mirrored grab centre
  radius?: number;
}

/** Starts a Move/Grab: records vertices within radius and their falloff weights. */
export function beginMoveGrab(
  geo: THREE.BufferGeometry,
  hitLocal: THREE.Vector3,
  radius: number,
  symmetryX: boolean
): GrabState {
  const pos = geo.attributes.position;
  const centers = centersFor(hitLocal, new THREE.Vector3(0, 0, 1), symmetryX).map((c) => c.p);
  const r2 = radius * radius;
  const ids: number[] = [];
  const ws: number[] = [];
  const org: number[] = [];
  const mir: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    let w = 0;
    let best = Infinity;
    let bestK = 0;
    for (let k = 0; k < centers.length; k++) {
      const c = centers[k];
      const dx = vx - c.x, dy = vy - c.y, dz = vz - c.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < r2) {
        w = Math.max(w, brushFalloff(Math.sqrt(d2), radius));
        // Each vertex follows the grab centre nearest to it, so when the brush and
        // its mirror overlap near the symmetry plane a vertex is never claimed by
        // the opposite side.
        if (d2 < best) { best = d2; bestK = k; }
      }
    }
    if (w > 0) { ids.push(i); ws.push(w); org.push(vx, vy, vz); mir.push(bestK === 1 ? 1 : 0); }
  }
  return {
    indices: Int32Array.from(ids), weights: Float32Array.from(ws), origin: Float32Array.from(org),
    mirrored: Uint8Array.from(mir), radius,
  };
}

/**
 * Applies a Move/Grab drag. deltaLocal is the pointer movement in mesh-local space
 * on the camera plane. Mirrored grabs move with mirrored X.
 */
export function applyMoveGrab(
  geo: THREE.BufferGeometry,
  grab: GrabState,
  deltaLocal: THREE.Vector3,
  hitLocalX: number,
  symmetryX: boolean,
  strength: number
): void {
  const arr = geo.attributes.position.array as Float32Array;
  const k = 0.55 + 0.45 * Math.min(1, strength);
  const mirrorActive = symmetryX && Math.abs(hitLocalX) > 0.3 && !!grab.mirrored;
  const seam = Math.max(1e-3, (grab.radius ?? 14) * 0.6);
  for (let j = 0; j < grab.indices.length; j++) {
    const i = grab.indices[j];
    const w = grab.weights[j] * k;
    const ox = grab.origin[j * 3];
    const mirrored = mirrorActive && grab.mirrored![j] === 1;
    let dx = mirrored ? -deltaLocal.x : deltaLocal.x;
    if (mirrorActive) {
      // Keep the symmetry seam closed: fade the sideways (X) part of the drag to 0
      // at the X = 0 plane, otherwise the two halves pull apart and open a crack.
      const t = Math.min(1, Math.abs(ox) / seam);
      dx *= t * t * (3 - 2 * t);
    }
    arr[i * 3] = ox + dx * w;
    arr[i * 3 + 1] = grab.origin[j * 3 + 1] + deltaLocal.y * w;
    arr[i * 3 + 2] = grab.origin[j * 3 + 2] + deltaLocal.z * w;
  }
  geo.attributes.position.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}


/**
 * Move/Grab can fold clay over itself (e.g. symmetric pulls toward the middle),
 * which flips triangles and shows up as dark cracks. Locally relax only the
 * folded neighbourhood, keeping each pass only if it reduces the fold count,
 * and stop as soon as no triangle is flipped relative to the pre-stroke mesh.
 */
export function unfoldFlippedFaces(
  geo: THREE.BufferGeometry,
  adjacency: number[][],
  refPositions: Float32Array,
  maxIterations = 14
): number {
  const idx = geo.index;
  if (!idx) return 0;
  const pos = geo.attributes.position;
  const arr = pos.array as Float32Array;
  const I = idx.array;
  const faceNormal = (P: ArrayLike<number>, t: number, out: number[]) => {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
    const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    out[0] = uy * vz - uz * vy; out[1] = uz * vx - ux * vz; out[2] = ux * vy - uy * vx;
  };
  const n0 = [0, 0, 0], n1 = [0, 0, 0];
  const flippedVerts = (): { count: number; verts: Set<number> } => {
    let count = 0;
    const verts = new Set<number>();
    for (let t = 0; t < I.length; t += 3) {
      faceNormal(refPositions, t, n0);
      faceNormal(arr, t, n1);
      if (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] < 0) {
        count++;
        verts.add(I[t]); verts.add(I[t + 1]); verts.add(I[t + 2]);
      }
    }
    return { count, verts };
  };
  let state = flippedVerts();
  const initial = state.count;
  if (initial === 0) return 0;
  for (let it = 0; it < maxIterations && state.count > 0; it++) {
    // region: flipped vertices plus two rings of neighbours
    let region = new Set<number>(state.verts);
    for (let ring = 0; ring < 2; ring++) {
      const next = new Set<number>(region);
      for (const v of region) for (const nb of adjacency[v] ?? []) next.add(nb);
      region = next;
    }
    const before = new Float32Array(arr);
    const lambda = 0.55;
    for (const i of region) {
      const nb = adjacency[i];
      if (!nb || nb.length === 0) continue;
      let ax = 0, ay = 0, az = 0;
      for (const j of nb) { ax += before[j * 3]; ay += before[j * 3 + 1]; az += before[j * 3 + 2]; }
      const inv = 1 / nb.length;
      arr[i * 3] = before[i * 3] + (ax * inv - before[i * 3]) * lambda;
      arr[i * 3 + 1] = before[i * 3 + 1] + (ay * inv - before[i * 3 + 1]) * lambda;
      arr[i * 3 + 2] = before[i * 3 + 2] + (az * inv - before[i * 3 + 2]) * lambda;
    }
    const next = flippedVerts();
    if (next.count > state.count) {
      arr.set(before); // don't make it worse
      break;
    }
    state = next;
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return initial;
}

/** One-tap global relax / smooth (Laplacian), keeps overall volume roughly stable. */
export function globalRelax(geo: THREE.BufferGeometry, adjacency: number[][], iterations = 2, lambda = 0.45): void {
  const pos = geo.attributes.position;
  const arr = pos.array as Float32Array;
  for (let it = 0; it < iterations; it++) {
    const src = new Float32Array(arr);
    for (let i = 0; i < pos.count; i++) {
      const nb = adjacency[i];
      if (!nb || nb.length === 0) continue;
      let ax = 0, ay = 0, az = 0;
      for (let j = 0; j < nb.length; j++) { const k = nb[j] * 3; ax += src[k]; ay += src[k + 1]; az += src[k + 2]; }
      const inv = 1 / nb.length;
      arr[i * 3] = src[i * 3] + (ax * inv - src[i * 3]) * lambda;
      arr[i * 3 + 1] = src[i * 3 + 1] + (ay * inv - src[i * 3 + 1]) * lambda;
      arr[i * 3 + 2] = src[i * 3 + 2] + (az * inv - src[i * 3 + 2]) * lambda;
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}
