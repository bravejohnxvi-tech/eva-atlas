import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { SYSTEM_REGISTRY } from '../src/data/systems';
import { isContext, normalizeModel, resolveMeshStructure, disposeModel, ivoryLights } from '../src/engine/model';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.setSize(1280, 960);
const canvas = document.createElement('canvas');
canvas.width = 480;
canvas.height = 360;
const ctx = canvas.getContext('2d');
ctx.imageSmoothingQuality = 'high';

export async function render(id) {
  const system = SYSTEM_REGISTRY[id];
  const { scene } = await loader.loadAsync(system.modelUrl);
  normalizeModel(scene, system);
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const s = resolveMeshStructure(mesh, system.structureByMeshId);
    if (!s || (id === 'mama' && !s.animRole)) {
      mesh.visible = false;
      return;
    }
    for (const original of [mesh.material].flat()) original.dispose();
    const context = isContext(s);
    mesh.material = new THREE.MeshStandardMaterial({
      transparent: context,
      opacity: context ? 0.28 : 1,
      depthWrite: !context,
      color: s.baseColorHex,
      roughness: s.roughness ?? 0.52,
      metalness: 0.04,
    });
  });
  const stage = new THREE.Scene();
  stage.add(scene, new THREE.AmbientLight('#fffaf2', 0.72));
  for (const [intensity, color, position] of ivoryLights) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(...position);
    stage.add(light);
  }
  const preset = system.cameraPresets[0];
  const camera = new THREE.PerspectiveCamera(38, 4 / 3, 0.04, 60);
  const target = new THREE.Vector3(...preset.target);
  camera.position.set(...preset.position);
  camera.lookAt(target);
  // Keep the preset direction. Back off if clipped, then fit the visible silhouette.
  const { width, height } = renderer.domElement;
  const pixels = new Uint8Array(width * height * 4);
  try {
    for (let attempt = 0; attempt < 8; attempt++) {
      renderer.render(stage, camera);
      const gl = renderer.getContext();
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let l = width,
        r = 0,
        b = height,
        t = 0;
      for (let i = 0; i < width * height; i++) {
        if (!pixels[4 * i + 3]) continue;
        const x = i % width,
          y = Math.floor(i / width);
        l = Math.min(l, x);
        r = Math.max(r, x);
        b = Math.min(b, y);
        t = Math.max(t, y);
      }
      if (r <= l || t <= b) throw Error('Modelo vacío ' + id);
      if (l && b && r < width - 1 && t < height - 1) {
        const scale = Math.min(440 / (r - l + 1), 328 / (t - b + 1));
        ctx.fillStyle = '#f2ede4';
        ctx.fillRect(0, 0, 480, 360);
        ctx.drawImage(
          renderer.domElement,
          240 - ((r + l + 1) * scale) / 2,
          180 - (height - (t + b + 1) / 2) * scale,
          width * scale,
          height * scale
        );
        return canvas.toDataURL('image/webp', 0.91);
      }
      camera.position.sub(target).multiplyScalar(1.18).add(target);
    }
    throw Error('Modelo recortado ' + id);
  } finally {
    disposeModel(scene);
  }
}
