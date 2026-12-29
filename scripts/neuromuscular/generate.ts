import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NEUROMUSCULAR } from '../../src/data/histology/neuromuscular';
import { writeModel } from './glb';

type Point = [number, number, number];
const { sin, cos, PI } = Math;
const parts = new Map<string, T.BufferGeometry[]>();
function add(name: string, g: T.BufferGeometry) {
  g.deleteAttribute('uv');
  if (!parts.has(name)) parts.set(name, []);
  parts.get(name)!.push(g.index ? g : mergeVertices(g));
}
function bead(id: string, [x, y, z]: Point, a: number, b = a, c = a, angle = 0, n = 16) {
  add(id, new T.SphereGeometry(1, n, Math.ceil(n * 0.66)).scale(a, b, c).rotateZ(angle).translate(x, y, z));
}
function tube(id: string, points: Point[], r: number, n = 14) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  add(id, new T.TubeGeometry(path, n, r, 12, false));
}
function rod(id: string, from: Point, to: Point, r: number, n = 16) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to);
  const mid = a.clone().lerp(b, 0.5);
  const rot = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  add(id, new T.CylinderGeometry(r, r, a.distanceTo(b), n).applyQuaternion(rot).translate(...mid.toArray()));
}
// Revolve a profile around the vertical axis, leaving the anterior half open.
function section(id: string, profile: [number, number][], x = 0, z = 0) {
  const points = new T.SplineCurve(profile.map((p) => new T.Vector2(...p))).getPoints(64);
  add(id, new T.LatheGeometry(points, 36, PI / 2, PI).translate(x, 0, z));
  const shape = new T.Shape([
    ...points,
    ...points
      .slice()
      .reverse()
      .map((p) => new T.Vector2(-p.x, p.y)),
  ]);
  add(id, new T.ShapeGeometry(shape).translate(x, 0, z));
}
function channel(id: string, x: number, y: number, z: number) {
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5;
    bead(id, [x + 0.052 * cos(a), y, z + 0.052 * sin(a)], 0.035, 0.088, 0.035, -0.18 * cos(a), 10);
  }
}
function axon() {
  rod('core', [-3.1, 0, 0], [3.18, 0, 0], 0.305, 48);
  for (let i = 0; i < 9; i++) {
    const a = (i * PI * 2) / 9,
      y = 0.215 * cos(a),
      z = 0.215 * sin(a);
    rod('tracks', [-3.18, y, z], [3.4 - 0.085 * (i % 3), y, z], 0.032);
  }
  for (const x of [-2.25, -0.75, 0.75, 2.25]) {
    const key = x === 0.75 ? 'internode' : 'sheath';
    // Round the paranodal ends and show concentric lamellae in cross section.
    for (let j = 0; j < 5; j++) {
      const r = 0.31 + 0.064 * j,
        d = 0.589 - 0.018 * j;
      const outline = [
        [r, -d],
        [r + 0.035, -d - 0.018],
        [r + 0.063, -d + 0.02],
        [r + 0.063, d - 0.02],
        [r + 0.035, d + 0.018],
        [r, d],
        [r, -d],
      ];
      add(
        key,
        new T.LatheGeometry(
          outline.map(([a, b]) => new T.Vector2(a, b)),
          48
        )
          .rotateZ(-PI / 2)
          .translate(x, 0, 0)
      );
    }
    const theta = 0.53 + 0.32 * sin(x * 2);
    if (key === 'sheath')
      bead('nuclei', [x, 0.62 * cos(theta), 0.62 * sin(theta)], 0.37, 0.115, 0.16, 0.04, 24);
  }
  [-1.5, 0, 1.5].forEach((x, i) => {
    const key = 'node' + (i + 1);
    rod(key, [x - 0.13, 0, 0], [x + 0.13, 0, 0], 0.311, 48);
    for (let j = 0; j < 16; j++) {
      const a = (j * PI) / 8;
      rod(key, [x, 0.3 * cos(a), 0.3 * sin(a)], [x, 0.4 * cos(a), 0.4 * sin(a)], 0.047, 10);
    }
  });
  for (const geometries of parts.values()) for (const g of geometries) g.rotateZ(0.39);
}

function synapse() {
  section('bouton', [
    [0, -0.04],
    [0.53, -0.015],
    [0.93, 0.16],
    [1.08, 0.53],
    [0.93, 0.97],
    [0.45, 1.32],
    [0.3, 1.63],
    [0.29, 1.91],
  ]);
  // Cap the two half-cylinders at their cut ends.
  add('bouton', new T.CircleGeometry(0.29, 32, 0, PI).rotateX(-PI / 2).translate(0, 1.91, 0));
  const spine = [
    [0.24, -1.65],
    [0.23, -1.27],
    [0.38, -1.03],
    [0.82, -0.8],
    [0.98, -0.49],
    [0.81, -0.33],
    [0.5, -0.31],
    [0, -0.32],
  ];
  add(
    'spine',
    new T.LatheGeometry(new T.SplineCurve(spine.map((p) => new T.Vector2(...p))).getPoints(48), 48)
  );
  add('spine', new T.CircleGeometry(0.24, 32).rotateX(PI / 2).translate(0, -1.65, 0));
  for (const [x, y, a] of [
    [-0.34, 1.04, 0.65],
    [0.61, 0.64, -1.14],
  ]) {
    bead('mito', [x, y, 0], 0.35, 0.145, 0.115, a, 32);
    for (let i = -2; i <= 2; i++)
      tube(
        'mito',
        [-0.07, 0, 0.07].map((v, j) => {
          const u = i * 0.105 + (j === 1 ? 0.04 : 0);
          return [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a), 0.105 - 0.007 * i * i];
        }),
        0.019
      );
  }
  for (const [x, y] of [
    [-0.81, 0.43],
    [-0.6, 0.63],
    [-0.45, 0.36],
    [-0.24, 0.58],
    [-0.03, 0.43],
    [0.03, 0.83],
    [0.21, 0.62],
    [0.31, 0.32],
    [0.81, 0.28],
    [0.23, 1.08],
    [-0.07, 1.32],
  ]) {
    bead('reserve', [x, y, 0.03], 0.095, 0.095, 0.095, 0, 22);
  }
  for (const x of [-0.32, 0, 0.32]) bead('docked', [x, 0.143, 0.04], 0.091);
  for (const x of [-0.55, -0.17, 0.17, 0.55]) channel('calcium', x, -0.04 + 0.12 * x * x, 0.04);
  for (const x of [-0.64, -0.32, 0, 0.32, 0.64]) channel('ampa', x, -0.3, 0.09);
}
function junction() {
  rod('fiber', [-2, -1.05, 0], [2, -1.05, 0], 0.69, 56);
  for (let j = -2; j <= 2; j++)
    for (let k = -2; k <= 2; k++) {
      if (j * j + k * k > 5) continue;
      const y = -1.05 + j * 0.23,
        z = k * 0.23;
      rod('fibrils', [-2.04, y, z], [2.07 + 0.04 * cos(j + k), y, z], 0.103, 16);
    }
  for (let i = -10; i <= 10; i++) {
    const x = i * 0.185;
    add('fiber', new T.TorusGeometry(0.68, 0.018, 8, 48).rotateY(PI / 2).translate(x, -1.05, 0));
  }
  tube(
    'motor',
    [
      [0.06, 1.75, 0],
      [0, 1.22, 0],
      [-0.28, 0.92, 0],
      [-0.92, 0.6, 0],
      [-1.05, 0.4, 0],
    ],
    0.132,
    36
  );
  tube(
    'motor',
    [
      [0, 1.22, 0],
      [0.42, 0.9, 0],
      [0.9, 0.69, 0],
      [1.05, 0.4, 0],
    ],
    0.111,
    28
  );
  tube(
    'motor',
    [
      [0, 1.22, 0],
      [0, 0.77, 0.08],
      [0, 0.42, 0],
    ],
    0.103
  );
  add('motor', new T.CircleGeometry(0.132, 24).rotateX(-PI / 2).translate(0.06, 1.75, 0));
  for (const x of [-1.05, 0, 1.05]) {
    section(
      'terminals',
      [
        [0, 0.07],
        [0.28, 0.09],
        [0.409, 0.24],
        [0.37, 0.46],
        [0.16, 0.58],
        [0, 0.59],
      ],
      x,
      0.145
    );
    for (const [u, y] of [
      [-0.24, 0.25],
      [-0.12, 0.38],
      [0, 0.23],
      [0.11, 0.45],
      [0.23, 0.27],
    ])
      bead('ach', [x + u, y, 0.16], 0.06);
    for (const dx of [-0.3, 0, 0.3]) channel('nachr', x + dx, -0.075, 0.14);
  }
  const shape = new T.Shape();
  shape.moveTo(-1.65, -0.59);
  for (let i = 0; i <= 11; i++) {
    const x = -1.65 + i * 0.3;
    shape.lineTo(x, -0.32);
    if (i !== 11) shape.bezierCurveTo(x, -0.03, x + 0.3, -0.03, x + 0.3, -0.32);
  }
  shape.lineTo(1.65, -0.59);
  shape.closePath();
  add(
    'folds',
    new T.ExtrudeGeometry(shape, {
      depth: 0.59,
      bevelSize: 0.022,
      bevelThickness: 0.025,
      bevelSegments: 3,
    }).translate(0, 0, -0.28)
  );
}

function sarcomere() {
  // A few planes of the filament lattice are isolated for the longitudinal view.
  for (const s of [-1, 1]) {
    const side = s === 1 ? '-right' : '-left',
      zDisc = 'z' + side;
    for (const y of [-0.9, -0.3, 0.3, 0.9]) {
      rod(zDisc, [2.2 * s, y, -0.52], [2.2 * s, y, 0.52], 0.055);
      for (const z of [-0.38, 0.38]) {
        if (y === -0.9) rod(zDisc, [2.2 * s, -0.99, z], [2.2 * s, 0.99, z], 0.065);
        for (let i = 0; i <= 24; i++) {
          const angle = i * 0.48;
          for (const h of [-1, 1]) {
            bead(
              'thin' + side,
              [s * (2.17 - i * 0.067), y + h * 0.046 * sin(angle), z + h * 0.046 * cos(angle)],
              0.054,
              0.054,
              0.054,
              0,
              9
            );
          }
        }
      }
    }
    for (const z of [-0.38, 0.38])
      for (const y of [-0.6, 0, 0.6]) {
        for (let i = 0; i < 7; i++) {
          const x = 0.43 + 0.154 * i;
          const dir = i % 2 ? 1 : -1;
          rod('heads', [s * x, y, z], [s * (x + 0.09), y + dir * 0.185, z], 0.031, 10);
          bead('heads', [s * (x + 0.08), y + dir * 0.19, z], 0.088, 0.055, 0.059, -dir * s * 0.46, 12);
        }
      }
  }
  for (const z of [-0.38, 0.38]) {
    rod('middle', [0, -0.68, z], [0, 0.68, z], 0.047);
    for (const y of [-0.6, 0, 0.6]) {
      rod('thick', [-1.53, y, z], [1.53, y, z], 0.09, 20);
      bead('middle', [0, y, z], 0.065, 0.103, 0.103);
    }
  }
  for (const y of [-0.6, 0, 0.6]) rod('middle', [0, y, -0.38], [0, y, 0.38], 0.047);
}

const builders = { axon, sinapsis: synapse, 'placa-motora': junction, sarcomero: sarcomere };
for (const system of NEUROMUSCULAR) {
  parts.clear();
  builders[system.id as keyof typeof builders]();
  await writeModel(system, parts);
}
