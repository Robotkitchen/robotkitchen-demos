import * as THREE from 'three';
import { stressToColor } from './materials';
import { StressMetrics } from '../types';

/**
 * Paints a structural FEA-style vertex-color stress heatmap (blue -> cyan -> green -> yellow -> red)
 * onto a geometry based on bending moment arm between loadPoint and anchorPoint,
 * plus stress concentration at the structural root/anchor.
 */
export function paintStressHeatmap(
  geo: THREE.BufferGeometry,
  worldOffset: THREE.Vector3,
  loadPoint: THREE.Vector3,
  anchorPoint: THREE.Vector3,
  metrics: StressMetrics
): void {
  const pos = geo.attributes.position;
  if (!pos) return;

  let colorAttr = geo.attributes.color as THREE.BufferAttribute | undefined;
  if (!colorAttr || colorAttr.count !== pos.count) {
    colorAttr = new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3);
    geo.setAttribute('color', colorAttr);
  }

  const span = Math.max(12, loadPoint.distanceTo(anchorPoint));
  // Utilization ratio scales the visual intensity so higher load / weaker material glows redder
  const utilization = Math.min(1.35, Math.max(0.25, metrics.peakStressMpa / Math.max(1, metrics.yieldStrengthMpa)));
  const c = new THREE.Color();
  const wp = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    wp.set(
      pos.getX(i) + worldOffset.x,
      pos.getY(i) + worldOffset.y,
      pos.getZ(i) + worldOffset.z
    );

    const dAnchor = wp.distanceTo(anchorPoint);
    const dLoad = wp.distanceTo(loadPoint);

    // Peak bending stress concentrates near the fixed anchor root & bearing contact near load
    const rootConc = Math.exp(-Math.pow(dAnchor / (span * 0.42), 1.65));
    const loadConc = 0.58 * Math.exp(-Math.pow(dLoad / (span * 0.34), 1.8));
    // Mid-beam bending gradient
    const beamPath = Math.max(0, 1 - (dAnchor + dLoad - span) / (span * 0.75)) * 0.38;

    const raw = Math.min(1, (rootConc + loadConc + beamPath) * utilization);
    stressToColor(raw, c);
    colorAttr.setXYZ(i, c.r, c.g, c.b);
  }

  colorAttr.needsUpdate = true;
}
