import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { NEUROMUSCULAR } from '../src/data/histology/neuromuscular';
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
  if (NEUROMUSCULAR.includes(system)) {
    for (const s of system.structures) {
      assert.match(s.id, /^[a-z0-9-]{1,80}$/);
      assert.equal(s.firestoreRegion, 'histologia');
    }
    assert.deepEqual(new Set(metas.map((m) => m.structure.id)), new Set(system.structures.map((s) => s.id)));
    assert.equal(system.structures.length, metas.length);
    for (const stop of system.guidedTour) {
      assert(system.structureById[stop.focusId]);
      assert(system.cameraPresets.some((camera) => camera.id === stop.presetId));
    }
    for (const question of system.clinicalQuestions) {
      assert(question.options.every((o) => system.structureById[o.id]));
      assert.equal(question.options.filter((o) => o.id === question.targetId).length, 1);
    }
  }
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
    const part = (id: string) => metas.find((m) => m.structure.meshId === id)!;
    if (system.id === 'axon') {
      sample(0.76);
      assert.equal(part('internode').material.transparent, sim.id === 'block');
      assert.equal(traces(system.id, sim)[2][1](0.76) > 0, sim.id === 'saltatory');
      animateMeshes(metas, system, null, 1 / scene.scale.x, 0, null, 0);
      assert.equal(part('internode').material.opacity, 1);
    }
    if (system.id === 'sinapsis') {
      sample(0.61);
      assert.equal(traces(system.id, sim)[1][1](0.61), sim.id === 'low-ca' ? 0.28 : 1);
    }
    if (system.id === 'placa-motora') {
      assert.equal(traces(system.id, sim)[1][1](0.63) > 0, sim.id === 'endplate');
    }
    if (system.id === 'sarcomero') {
      sample(0.5);
      const left = part('z-left').mesh.position.x;
      assert.equal(left, sim.id === 'sliding' ? 0.38 : 0);
      assert.equal(part('z-right').mesh.position.x, -left || 0);
      assert.equal(part('thin-left').mesh.position.x, left);
      assert.equal(part('thin-right').mesh.position.x, -left || 0);
      assert.equal(part('thick').mesh.scale.x, 1);
      assert.equal(part('heads').mesh.morphTargetInfluences?.[0], 1);
      assert(Math.abs(traces(system.id, sim)[1][1](0.5) - (100 * (2.2 - left)) / 2.2) < 1e-6);
      sample(0);
      assert.equal(part('heads').mesh.morphTargetInfluences?.[0], 0);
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
