import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { DxfEntity } from '../types';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function buildCleanExportGroup(root: THREE.Object3D): THREE.Group {
  const group = new THREE.Group();
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh && obj.userData?.exportable) {
      const m = obj as THREE.Mesh;
      const geo = m.geometry.clone();
      geo.applyMatrix4(m.matrixWorld);
      const cleanMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xcccccc }));
      cleanMesh.name = m.name || 'rk_part';
      group.add(cleanMesh);
    }
  });
  return group;
}

export function exportSTL(root: THREE.Object3D, baseName: string): number {
  const group = buildCleanExportGroup(root);
  const exporter = new STLExporter();
  const result = exporter.parse(group, { binary: true }) as DataView;
  const blob = new Blob([result.buffer as ArrayBuffer], { type: 'application/octet-stream' });
  triggerDownload(blob, baseName + '.stl');
  return blob.size;
}

export function exportOBJ(root: THREE.Object3D, baseName: string): number {
  const group = buildCleanExportGroup(root);
  const exporter = new OBJExporter();
  const text = exporter.parse(group);
  const header = '# Exported by RK · 3D Studio (robotkitchen.us)\n# Compatible with ZBrush, 3ds Max, Blender, Maya\n';
  const blob = new Blob([header + text], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, baseName + '.obj');
  return blob.size;
}

export async function exportGLB(root: THREE.Object3D, baseName: string): Promise<number> {
  const group = buildCleanExportGroup(root);
  const exporter = new GLTFExporter();
  const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(group, (res) => resolve(res as ArrayBuffer), (err) => reject(err), { binary: true });
  });
  const blob = new Blob([buffer], { type: 'model/gltf-binary' });
  triggerDownload(blob, baseName + '.glb');
  return blob.size;
}

export function exportDXF(entities: DxfEntity[], baseName: string): number {
  const lines: string[] = [
    '0', 'SECTION', '2', 'HEADER',
    '9', '$ACADVER', '1', 'AC1009',
    '9', '$INSUNITS', '70', '4',
    '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES',
  ];
  const pushLine = (x1: number, y1: number, x2: number, y2: number, layer: string) => {
    lines.push('0', 'LINE', '8', layer, '10', x1.toFixed(3), '20', y1.toFixed(3), '30', '0.0', '11', x2.toFixed(3), '21', y2.toFixed(3), '31', '0.0');
  };
  for (const e of entities) {
    const layer = e.layer || '0';
    if (e.type === 'rect' && e.x !== undefined && e.y !== undefined && e.w !== undefined && e.h !== undefined) {
      const x1 = e.x, y1 = e.y, x2 = e.x + e.w, y2 = e.y + e.h;
      pushLine(x1, y1, x2, y1, layer); pushLine(x2, y1, x2, y2, layer); pushLine(x2, y2, x1, y2, layer); pushLine(x1, y2, x1, y1, layer);
    } else if (e.type === 'circle' && e.x !== undefined && e.y !== undefined && e.r !== undefined) {
      lines.push('0', 'CIRCLE', '8', layer, '10', e.x.toFixed(3), '20', e.y.toFixed(3), '30', '0.0', '40', e.r.toFixed(3));
    } else if (e.type === 'line' && e.x1 !== undefined && e.y1 !== undefined && e.x2 !== undefined && e.y2 !== undefined) {
      pushLine(e.x1, e.y1, e.x2, e.y2, layer);
    }
  }
  lines.push('0', 'ENDSEC', '0', 'EOF', '');
  const blob = new Blob([lines.join('\n')], { type: 'application/dxf' });
  triggerDownload(blob, baseName + '.dxf');
  return blob.size;
}

export function exportPythonScript(pyScript: string, baseName: string): number {
  const blob = new Blob([pyScript], { type: 'text/x-python;charset=utf-8' });
  triggerDownload(blob, baseName + '_build123d.py');
  return blob.size;
}
