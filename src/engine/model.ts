import * as THREE from 'three';
import type { AnatomyStructure, SystemDefinition } from '../data/anatomyTypes';

export function resolveMeshStructure(
  obj: THREE.Object3D,
  byMeshId: Record<string, AnatomyStructure>
): AnatomyStructure | undefined {
  if (obj.userData && typeof obj.userData.structureId === 'string' && byMeshId[obj.userData.structureId]) {
    return byMeshId[obj.userData.structureId];
  }
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur.name && byMeshId[cur.name]) return byMeshId[cur.name];
    cur = cur.parent;
  }
  return undefined;
}

export function normalizeModel(rawRoot: THREE.Object3D, system: SystemDefinition) {
  if (!system.useNativeTransform) {
    rawRoot.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(rawRoot);
    const rawCenter = new THREE.Vector3();
    const rawSize = new THREE.Vector3();
    rawBox.getCenter(rawCenter);
    rawBox.getSize(rawSize);
    const maxDim = Math.max(0.001, rawSize.x, rawSize.y, rawSize.z);
    const uniformScale = system.canonicalSize / maxDim;
    rawRoot.scale.setScalar(uniformScale);
    rawRoot.position.set(-rawCenter.x * uniformScale, -rawCenter.y * uniformScale, -rawCenter.z * uniformScale);
  }
}

export function disposeModel(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.geometry.dispose();
    for (const material of [obj.material].flat()) material.dispose();
  });
}

export const ivoryLights: [number, string, [number, number, number]][] = [
  [1.55, '#fff4e2', [4.5, 6.5, 5.5]],
  [0.66, '#ebe5dc', [-5, 2.5, 3]],
  [0.72, '#fde6c4', [0, 3.5, -5.5]],
  [0.28, '#c2b29f', [0, -4, 3]],
];

// Keep surrounding anatomy for orientation without obscuring deep structures.
const contextSystems = new Set([
  'amigdalas',
  'medula-osea',
  'articulaciones',
  'vejiga',
  'pineal',
  'nariz',
  'ojo',
  'vesicula',
  'pancreas',
  'timo',
]);

export function isContext(s: AnatomyStructure) {
  return !s.animRole && contextSystems.has(s.systemId);
}
