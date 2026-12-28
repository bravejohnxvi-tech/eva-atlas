import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { SYSTEM_LIST } from '../src/data/systems';
import { phaseAt, protagonist, simulations } from '../src/engine/simulations';
import { Playback } from '../src/engine/playback';
import { traces } from '../src/engine/telemetry';
import { disposeModel, normalizeModel, resolveMeshStructure } from '../src/engine/model';
import { createFlow } from '../src/engine/flowParticles';
import { animateMeshes, type MeshMeta } from '../src/engine/animationEngine';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
let count = 0;
let maxInstances = 0;
for (const system of SYSTEM_LIST) {
  const data = await readFile('public' + system.modelUrl);
  const { scene } = await loader.parseAsync(Uint8Array.from(data).buffer, '');
  normalizeModel(scene, system);
  scene.updateMatrixWorld(true);
  const metas: MeshMeta[] = [];
  scene.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const structure = resolveMeshStructure(mesh, system.structureByMeshId);
    if (!structure) return;
    const worldCenter = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
    metas.push({
      mesh,
      structure,
      worldCenter,
      material: mesh.material,
      basePos: mesh.position.clone(),
      baseRot: mesh.rotation.clone(),
      baseScale: mesh.scale.clone(),
      localCenter: mesh.geometry.boundingBox.getCenter(new THREE.Vector3()),
      regionCenter: worldCenter,
      explodeDir: new THREE.Vector3(),
      baseColor: mesh.material.color,
      ribIndex: 1,
      sideSign: 1,
      baseEmissive: new THREE.Color(0),
      baseEmissiveInt: 0,
      baseOpacity: 1,
      baseTransparent: false,
      baseDepthWrite: true,
      canAnimateEmissive: true,
    });
  });
  const options = simulations[system.id];
  assert(options.length >= 2 && new Set(options.map((s) => s.id)).size === options.length);
  for (const sim of options) {
    const name = system.id + '/' + sim.id;
    assert.equal(sim.phases[0].start, 0);
    const clock = new Playback(sim);
    clock.advance(sim.seconds / 4);
    assert.equal(clock.snapshot().t, 0.25);
    clock.update({ speed: 2, loop: false, highlight: true });
    clock.advance(sim.seconds);
    assert.equal(clock.snapshot().playing, false);
    assert.equal(clock.snapshot().t, 1);
    const flow = createFlow(system, metas, clock, new THREE.Plane());
    assert(flow.mesh.count > 0, name);
    maxInstances = Math.max(maxInstances, flow.mesh.count);
    const sample = (t: number) => {
      clock.seek(t);
      clock.advance(1);
      assert.equal(clock.snapshot().t, t);
      animateMeshes(metas, system, clock, 1 / scene.scale.x, 0, null, 0);
      flow.update();
      assert(flow.mesh.instanceMatrix.array.every(Number.isFinite), name);
      for (const m of metas) {
        m.mesh.updateMatrix();
        assert(m.mesh.matrix.elements.every(Number.isFinite), name);
        assert(Number.isFinite(m.material.emissiveIntensity), name);
      }
      for (const [, value] of traces(system.id, sim)) assert(Number.isFinite(value(t)), name);
      return Array.from(flow.mesh.instanceMatrix.array);
    };
    for (const phase of sim.phases) {
      assert.equal(phaseAt(sim, phase.start), phase, name);
      assert(
        metas.some((m) => protagonist(phase, m.structure)),
        name + ' ' + phase.title
      );
      sample(phase.start);
    }
    const before = sample(0.38);
    sample(1);
    assert.deepEqual(sample(0.38), before, name);
    clock.update({ particles: false });
    flow.update();
    assert(!flow.mesh.visible, name);
    flow.dispose();
    count++;
  }
  disposeModel(scene);
}
console.log(
  SYSTEM_LIST.length,
  'modelos,',
  count,
  'simulaciones, máximo de',
  maxInstances,
  'partículas por escena'
);
