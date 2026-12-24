import * as THREE from 'three';

export type Lang = 'zh' | 'en';
export type Unit = 'mm' | 'in';

export type WorkspaceMode = 'sculpt' | 'max';

export type SculptBaseId = 'bust' | 'sphere' | 'torus' | 'cad';
export type CadModelId = 'magsafe' | 'headphone' | 'enclosure' | 'gear';

export type SculptBrush = 'move' | 'clay' | 'carve' | 'smooth' | 'inflate' | 'flatten';
export type SculptShader = 'redwax' | 'grayclay' | 'pbr';

export type ViewMode = 'solid' | 'wireframe' | 'xray' | 'blueprint';
export type CameraPreset = 'persp' | 'top' | 'front' | 'left';
export type MaterialId = 'PLA' | 'PETG' | 'ABS' | 'ALU6061';

export type PanelTab = 'design' | 'try' | 'build';

export interface ModifierAxis {
  bendAxis: 'X' | 'Y' | 'Z';
  twistAxis: 'X' | 'Y' | 'Z';
}

export interface ModifierStackState {
  bend: { enabled: boolean; angle: number; axis: 'X' | 'Y' | 'Z' };
  twist: { enabled: boolean; angle: number; axis: 'X' | 'Y' | 'Z' };
  taper: { enabled: boolean; amount: number; curve: number };
  noise: { enabled: boolean; strength: number; scale: number };
}

export interface ParamSpec {
  key: string;
  labelZh: string;
  labelEn: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultValue: number;
}

export type ParamValues = Record<string, number>;

export interface MaterialSpec {
  id: MaterialId;
  nameZh: string;
  nameEn: string;
  densityGcm3: number;
  yieldMpa: number;
  modulusGpa: number;
  costPerKgUsd: number;
  nozzleC: string;
  bedC: string;
  color: string;
}

export interface StressMetrics {
  peakStressMpa: number;
  yieldStrengthMpa: number;
  safetyFactor: number;
  deflectionMm: number;
  status: 'safe' | 'caution' | 'danger';
}

export interface EngineeringStats {
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  volumeCm3: number;
  massG: number;
  printTimeMin: number;
  filamentCostUsd: number;
  vertexCount: number;
  triangleCount: number;
}

export interface BomItem {
  part: string;
  qty: string;
  spec: string;
  source: string;
}

export interface DxfEntity {
  type: 'rect' | 'circle' | 'line' | 'poly';
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  r?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  points?: [number, number][];
  layer?: string;
}

export interface CadPartSpec {
  id: string;
  nameZh: string;
  nameEn: string;
  geometry: THREE.BufferGeometry;
  color: number;
  metalness?: number;
  roughness?: number;
  explodeOffset: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export interface CadAssembly {
  parts: CadPartSpec[];
  loadPoint: THREE.Vector3;
  anchorPoint: THREE.Vector3;
  calcStress: (loadKg: number, mat: MaterialSpec) => StressMetrics;
  dxfEntities: DxfEntity[];
  pyScript: string;
  bom: (lang: Lang, massG: number, mat: MaterialSpec) => BomItem[];
  steps: (lang: Lang, mat: MaterialSpec) => string[];
}
