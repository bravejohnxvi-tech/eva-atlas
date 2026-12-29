import * as THREE from 'three';
import type { AnimRole, SystemDefinition } from '../data/anatomyTypes';
import type { Playback } from './playback';
import type { MeshMeta } from './animationEngine';
import { breathVolume } from './telemetry';

const colors = {
  oxygen: '#d82943',
  venous: '#327edf',
  air: '#18cabb',
  neural: '#ffc23c',
  calcium: '#25c5c2',
  transmitter: '#ae75e3',
  bolus: '#ed9236',
  bile: '#9abe43',
  urine: '#efba32',
  lymph: '#70d19e',
  vesicle: '#b581dd',
  milk: '#fff4d2',
};
type Kind = keyof typeof colors;
type Path = {
  curve: THREE.CatmullRomCurve3;
  count: number;
  kind: Kind;
  start: number;
  end: number;
  reverseOnExhale: boolean;
};

// Named landmarks take priority over role groups. Repeated meshes in a landmark
// contribute to one centroid. Ordered groups are useful for a chain (e.g. ossicles).
export function routes(system: SystemDefinition, metas: MeshMeta[], playback: Playback) {
  const mode = playback.simulation.id;
  const paths: Path[] = [];
  const ordered = [...metas].sort((a, b) => (a.structure.animOrder ?? 0) - (b.structure.animOrder ?? 0));
  const centers = new Map<string, THREE.Vector3>();
  const totals = new Map<string, number>();
  for (const { structure, worldCenter } of ordered) {
    const key = structure.meshId;
    const mean = centers.get(key);
    const count = (totals.get(key) ?? 0) + 1;
    if (mean) mean.lerp(worldCenter, 1 / count);
    else centers.set(key, worldCenter.clone());
    totals.set(key, count);
  }
  const roles = (...keys: AnimRole[]) => [
    ...new Set(
      ordered
        .filter((m) => m.structure.animRole && keys.includes(m.structure.animRole))
        .map((m) => m.structure.meshId)
    ),
  ];
  const size = system.canonicalSize;
  function add(kind: Kind, keys: string[], start = 0, end = 1, reverseOnExhale = false, count = 7) {
    const points = keys.flatMap((key) => centers.get(key) ?? []);
    if (!points.length) return;
    if (points.length === 1 || points.every((point) => point.distanceToSquared(points[0]) < 1e-8)) {
      // A single mesh has no lumen landmarks. Show a short local schematic vector.
      const center = points[0];
      const dy = new THREE.Vector3(0, size * 0.055, 0);
      points.splice(0, points.length, center.clone().add(dy), center.clone().sub(dy));
    }
    paths.push({ curve: new THREE.CatmullRomCurve3(points), kind, start, end, reverseOnExhale, count });
  }
  const sides = ['right', 'left'];
  if (mode === 'perfusion') {
    const tissue = roles('gland', 'uterus-organ', 'lymph-node-zone')[0];
    add('oxygen', [roles('artery')[0], tissue], 0, 0.55);
    add('venous', [tissue, roles('vein')[0]], 0.45);
  } else
    switch (system.id) {
      case 'axon': {
        add('neural', ['node1', 'node2'], 0.12, 0.44, false, 4);
        if (mode === 'block') add('neural', ['node2', 'internode'], 0.44, 0.6, false, 3);
        else add('neural', ['node2', 'node3'], 0.44, 0.76, false, 4);
        break;
      }
      case 'sinapsis':
        add('calcium', ['calcium', 'docked'], 0.18, 0.34, false, mode === 'low-ca' ? 1 : 4);
        add('transmitter', ['docked', 'ampa'], 0.35, 0.53, false, mode === 'low-ca' ? 1 : 5);
        break;
      case 'placa-motora':
        add('neural', ['motor', 'terminals'], 0, 0.2, false, 4);
        add('transmitter', ['ach', 'nachr'], 0.2, 0.38, false, 5);
        if (mode === 'endplate') add('neural', ['folds', 'fiber'], 0.56, 0.72, false, 4);
        break;
      case 'sarcomero':
        // The reticulum is outside the isolated lattice. Show local calcium
        // flux towards the thin filaments and back as the muscle relaxes.
        for (const key of ['thin-left', 'thin-right']) {
          const target = centers.get(key)!;
          const outer = target.clone().add(new THREE.Vector3(0, 0.27 * size, 0));
          centers.set('outside', outer);
          add('calcium', ['outside', key], 0, 0.2, false, 4);
          add('calcium', [key, 'outside'], 0.68, 0.95, false, 4);
        }
        break;
      case 'corazon':
        for (const side of sides) {
          const kind = side === 'right' ? 'venous' : 'oxygen';
          const inlet = side === 'right' ? 'superior-vena-cava' : 'left-atrium';
          const atrium = side + '-atrium',
            ventricle = side + '-ventricle';
          add(kind, [atrium, ventricle], 0, 0.16);
          add(
            kind,
            [ventricle, ...(side === 'right' ? ['pulmonary-trunk'] : ['ascending-aorta', 'aortic-arch'])],
            0.25,
            0.52
          );
          add(kind, [...new Set([inlet, atrium, ventricle])], 0.62);
        }
        break;
      case 'vascular':
        add(
          'oxygen',
          ['ascending-aorta', 'aortic-arch', 'thoracic-aorta', 'abdominal-aorta', 'common-iliac-arteries'],
          0,
          mode === 'blood' ? 0.5 : 1
        );
        if (mode === 'blood') add('venous', ['common-iliac-veins', 'inferior-vena-cava'], 0.5);
        break;
      case 'respiratorio':
        for (const [bronchus, lobe] of [
          ['FMA26661', 'FMA7363'],
          ['FMA26662', 'FMA7379'],
        ]) {
          add(
            mode === 'gas' ? 'oxygen' : 'air',
            ['FMA7394', bronchus, lobe],
            0,
            mode === 'gas' ? 0.42 : 1,
            mode !== 'gas'
          );
          if (mode === 'gas') add('venous', [lobe, bronchus, 'FMA7394'], 0.42);
        }
        break;
      case 'nariz':
        add('air', ['nasal-cavity', 'inferior-conchae', 'nasopharynx'], 0, 1, true);
        if (mode === 'sinus') add('air', ['maxillary-sinuses', 'nasal-cavity'], 0.42);
        break;
      case 'laringe':
        add(
          'air',
          mode === 'voice'
            ? ['trachea', 'vocal-ligaments', 'epiglottis']
            : ['epiglottis', 'vocal-ligaments', 'trachea'],
          0,
          1,
          mode === 'quiet'
        );
        break;
      case 'diafragma':
        for (const side of sides) add('air', [side + '-lung-lower-lobe', side + '-hemidiaphragm'], 0, 1, true);
        break;
      case 'esqueletico':
        for (const side of sides)
          add('air', [side + '-first-rib', side + '-fifth-rib', side + '-ninth-rib'], 0, 1, true);
        break;
      case 'encefalo':
        if (mode === 'reveal')
          add(
            'air',
            ['left-lateral-ventricle', 'third-ventricle', 'cerebral-aqueduct', 'fourth-ventricle'],
            0.28,
            0.8
          );
        else add('neural', ['left-frontal', 'midbrain', 'pons', 'medulla']);
        break;
      case 'medula':
      case 'nervios': {
        const path =
          system.id === 'medula'
            ? ['medulla-oblongata', 'nerve-c2', 'nerve-c5', 'nerve-c8', 'brachial-plexus']
            : ['spinal-nerve-roots', 'brachial-plexus', 'musculocutaneous-nerves'];
        if (mode === 'reflex') {
          const segment = system.id === 'medula' ? ['spinal-cord', 'nerve-c6', 'brachial-plexus'] : path;
          add('neural', [...segment].reverse(), 0, 0.4);
          add('neural', [segment[0]], 0.4, 0.6);
          add('neural', segment, 0.6);
        } else add('neural', mode === 'motor' ? path : path.reverse());
        break;
      }
      case 'dientes':
        add('bolus', ['upper-right-first-molar', 'lower-right-first-molar'], 0, mode === 'swallow' ? 0.32 : 1);
        break;
      case 'lengua':
        add('bolus', ['tongue', 'hyoglossus'], 0, mode === 'swallow' ? 0.32 : 1);
        break;
      case 'salivales':
        for (const side of sides) add('air', [side + '-parotid-gland', side + '-parotid-duct'], 0.35);
        break;
      case 'faringe':
        add('bolus', roles('gi-segment'), mode === 'swallow' ? 0.32 : 0, mode === 'swallow' ? 0.55 : 1);
        break;
      case 'esofago':
        add('bolus', roles('gi-segment'), mode === 'swallow' ? 0.55 : 0);
        break;
      case 'estomago':
      case 'intestinos':
        if (mode === 'mix') for (const key of roles('gi-segment').slice(0, 3)) add('bolus', [key]);
        else
          add(
            'bolus',
            roles('gi-segment').filter((key) => !/appendix|taenia/.test(key))
          );
        break;
      case 'vesicula':
        add(
          'bile',
          mode === 'storage'
            ? ['intrahepatic-ducts', 'common-hepatic-duct', 'cystic-duct', 'gallbladder']
            : ['gallbladder', 'cystic-duct', 'duodenum']
        );
        break;
      case 'higado':
      case 'lobulillo': {
        const liver = system.id === 'higado';
        if (mode === 'portal') {
          const center = liver ? 'liver' : 'sinusoids';
          add('venous', [liver ? 'portal' : 'portal-venules', center, liver ? 'hepatic-veins' : 'central-vein']);
          add('oxygen', [liver ? 'artery' : 'hepatic-arterioles', center], 0, 0.5);
        } else
          add(
            'bile',
            liver
              ? ['gallbladder', 'cystic', 'biliary']
              : ['centrilobular-hepatocytes', 'periportal-hepatocytes', 'bile-ducts']
          );
        break;
      }
      case 'pancreas':
        add(mode === 'hormone' ? 'vesicle' : 'air', [
          'pancreatic-body-and-tail',
          mode === 'hormone' ? roles('vein')[0] : 'pancreatic-duct',
        ]);
        break;
      case 'rinones':
        for (const side of sides) {
          const kidney = side + '-kidney';
          if (mode === 'filter') add('oxygen', [side + '-renal-artery', kidney], 0, 0.4);
          add('urine', [kidney, side + '-ureter'], mode === 'filter' ? 0.7 : 0.25);
        }
        break;
      case 'vejiga': {
        const voidAt = playback.simulation.phases[2].start;
        for (const side of sides) add('urine', [side + '-ureter', 'urinary-bladder'], 0, voidAt);
        add('urine', ['urinary-bladder', 'urethra'], voidAt);
        break;
      }
      case 'hipofisis':
        add(
          'vesicle',
          mode === 'axis'
            ? ['hypothalamus', 'tuber-cinereum', 'pituitary-gland']
            : ['pituitary-gland', roles('vein')[0]]
        );
        break;
      case 'pineal':
      case 'tiroides':
      case 'suprarrenales':
        add('vesicle', [roles('gland')[0], roles('vein')[0]], mode === 'night' ? 0.5 : 0.4);
        break;
      case 'ganglio':
        add('lymph', roles('lymph-node-zone'));
        break;
      case 'amigdalas':
      case 'timo':
      case 'bazo':
        for (const key of roles('lymph-node-zone')) add('lymph', [key]);
        break;
      case 'ojo':
        add('neural', mode === 'gaze' ? ['lateral-rectus', 'medial-rectus'] : ['retina', 'optic-nerve']);
        break;
      case 'oido':
        add('neural', ['tympanic-membrane', 'malleus'], 0, 0.22);
        add('neural', roles('ossicle'), 0.22, 0.55);
        add('air', ['stapes', 'cochlea'], 0.55, 0.8);
        add('neural', ['cochlea', 'vestibulocochlear-nerve'], 0.8);
        break;
      case 'piel':
        add('oxygen', ['arteries', 'papillary-dermis'], 0, 1, false, mode === 'cold' ? 2 : 6);
        if (mode === 'heat') add('air', ['sweat-gland', 'epidermis'], 0.45);
        break;
      case 'muscular':
      case 'articulaciones':
        for (const key of (mode === 'forced'
          ? roles('muscle-respiratory')
          : roles('joint-ligament', 'muscle-agonist', 'muscle-antagonist')
        ).slice(0, 4))
          add('neural', [key]);
        break;
      case 'utero':
        add('neural', ['fundus', 'body']);
        break;
      case 'prostata':
        add('vesicle', ['prostate', 'urethra'], 0.5);
        break;
      case 'celula':
        if (mode === 'atp') add('neural', ['mitochondria']);
        else {
          add('vesicle', ['chromatin', 'rough-er'], 0, 0.25);
          add('vesicle', ['rough-er', 'golgi-apparatus'], 0.25, 0.5);
          add('vesicle', ['golgi-apparatus', 'vesicles'], 0.5, 0.75);
          add('vesicle', ['vesicles', 'plasma-membrane'], 0.75);
        }
        break;
      case 'medula-osea':
        for (const key of roles('organelle')) add(mode === 'epo' ? 'oxygen' : 'vesicle', [key]);
        break;
      case 'placenta':
        if (mode === 'maternal') {
          add('oxygen', ['basal-plate'], 0, 0.5);
          add('venous', ['basal-plate'], 0.5);
        } else {
          add('venous', ['umbilical-arteries', 'placental-vessels'], 0, 0.5);
          add('oxygen', ['placental-vessels', 'umbilical-vein'], 0.5);
        }
        break;
      case 'mama':
        for (const side of sides)
          add(
            'milk',
            mode === 'milk'
              ? [side + '-mammary-lobes', side + '-main-lactiferous-ducts', side + '-main-lactiferous-sinuses']
              : [side + '-mammary-lobes'],
            mode === 'milk' ? 0.4 : 0
          );
        break;
    }
  return paths;
}

export function createFlow(system: SystemDefinition, metas: MeshMeta[], playback: Playback, plane: THREE.Plane) {
  const paths = routes(system, metas, playback);
  const geometry = new THREE.SphereGeometry(system.canonicalSize * 0.011, 10, 8);
  const material = new THREE.MeshBasicMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    clippingPlanes: [plane],
  });
  const mesh = new THREE.InstancedMesh(
    geometry,
    material,
    paths.reduce((sum, p) => sum + p.count, 0)
  );
  mesh.renderOrder = 10;
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const point = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  let index = 0;
  for (const path of paths) {
    const color = new THREE.Color(colors[path.kind]);
    for (let i = 0; i < path.count; i++) mesh.setColorAt(index++, color);
  }
  function update() {
    const { t, particles } = playback.snapshot();
    mesh.visible = particles;
    if (!particles) return;
    let slot = 0;
    for (const path of paths) {
      let progress = path.reverseOnExhale ? breathVolume(t) : (t - path.start) / (path.end - path.start);
      if (path.kind === 'neural') progress = Math.round(progress * 24) / 24;
      for (let i = 0; i < path.count; i++) {
        const u = progress * (1 + (path.count - 1) * 0.04) - i * 0.04;
        const radius =
          u < 0 || u > 1 || progress > 1 || progress < 0
            ? 0
            : (1.3 - i * 0.12) * (path.kind === 'bolus' ? 1.8 : 1);
        path.curve.getPoint(Math.max(0, Math.min(1, u)), point);
        mesh.setMatrixAt(slot++, matrix.makeScale(radius, radius, radius).setPosition(point));
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  update();
  return {
    mesh,
    update,
    dispose() {
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
