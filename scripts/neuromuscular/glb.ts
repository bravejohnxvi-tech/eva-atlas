// Single-scene GLB writer for opaque, indexed triangle meshes. Each structure
// is a single draw call, even when it contains many disconnected filaments.
import { writeFile } from 'node:fs/promises';
import { MeshoptEncoder } from 'meshoptimizer';
import { Box3, Color, Vector3, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SystemDefinition } from '../../src/data/anatomyTypes';

export async function writeModel(system: SystemDefinition, parts: Map<string, BufferGeometry[]>) {
  await MeshoptEncoder.ready;
  const chunks: Buffer[] = [];
  const bufferViews: object[] = [],
    accessors: object[] = [],
    materials: object[] = [],
    meshes: object[] = [];
  const extension = 'EXT_meshopt_compression';
  let packed = 0,
    raw = 0;
  function attribute(data: Float32Array | Uint32Array, bounds = {}) {
    const index = data instanceof Uint32Array;
    const byteStride = index ? 4 : 12;
    const mode = index ? 'TRIANGLES' : 'ATTRIBUTES';
    const count = data.byteLength / byteStride;
    const src = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    const compressed = Buffer.from(MeshoptEncoder.encodeGltfBuffer(src, count, byteStride, mode));
    const padding = Buffer.alloc(-compressed.length & 3);
    const bufferView = bufferViews.length;
    bufferViews.push({
      buffer: 1,
      byteOffset: raw,
      byteLength: data.byteLength,
      target: index ? 34963 : 34962,
      byteStride: index ? undefined : byteStride,
      extensions: {
        [extension]: {
          buffer: 0,
          byteOffset: packed,
          byteLength: compressed.length,
          byteStride,
          count,
          mode,
        },
      },
    });
    raw += data.byteLength;
    packed += compressed.length + padding.length;
    chunks.push(compressed, padding);
    accessors.push({
      bufferView,
      componentType: index ? 5125 : 5126,
      type: index ? 'SCALAR' : 'VEC3',
      count,
      ...bounds,
    });
    return bufferView;
  }
  if (parts.size !== system.structures.length) throw Error('Revisar mallas de ' + system.id);
  const nodes = system.structures.map(({ meshId, baseColorHex }, mesh) => {
    const pieces = parts.get(meshId);
    if (!pieces) throw Error('Falta ' + meshId);
    const geometry = mergeGeometries(pieces);
    const positions = new Float32Array(geometry.getAttribute('position').array);
    const normals = new Float32Array(geometry.getAttribute('normal').array);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    const POSITION = attribute(positions, { min: box.min.toArray(), max: box.max.toArray() });
    const NORMAL = attribute(normals);
    const indices = attribute(new Uint32Array(geometry.index!.array));
    // Rotate the two sets of myosin levers towards M. The base of each
    // lever stays anchored in the thick filament. End poses are interpolated
    // by WebGL, without rewriting the vertex buffers on each frame.
    let targets;
    if (meshId === 'heads') {
      const delta = new Float32Array(positions.length);
      const bounds = new Box3();
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i],
          y = positions[i + 1];
        const arm = Math.abs(y - Math.round(y / 0.6) * 0.6);
        delta[i] = -Math.sign(x) * 0.13 * Math.min(1, arm / 0.19);
        bounds.expandByPoint(new Vector3(delta[i], 0, 0));
      }
      targets = [{ POSITION: attribute(delta, { min: bounds.min.toArray(), max: bounds.max.toArray() }) }];
    }
    materials.push({
      pbrMetallicRoughness: {
        baseColorFactor: [...new Color(baseColorHex).toArray(), 1],
        metallicFactor: 0,
        roughnessFactor: 0.5,
      },
    });
    meshes.push({ primitives: [{ attributes: { POSITION, NORMAL }, indices, material: mesh, targets }] });
    return { name: meshId, mesh };
  });
  const json = Buffer.from(
    JSON.stringify({
      asset: { version: '2.0', generator: 'EVA Atlas', copyright: 'EVA Atlas · MIT' },
      extensionsUsed: [extension],
      extensionsRequired: [extension],
      scene: 0,
      scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes,
      meshes,
      materials,
      accessors,
      bufferViews,
      buffers: [{ byteLength: packed }, { byteLength: raw, extensions: { [extension]: { fallback: true } } }],
    })
  );
  const padded = Buffer.concat([json, Buffer.alloc(-json.length & 3, 32)]);
  const words = (...numbers: number[]) => {
    const b = Buffer.alloc(numbers.length * 4);
    numbers.forEach((v, i) => b.writeUInt32LE(v, i * 4));
    return b;
  };
  const glb = Buffer.concat([
    words(0x46546c67, 2, 28 + padded.length + packed, padded.length, 0x4e4f534a),
    padded,
    words(packed, 0x004e4942),
    ...chunks,
  ]);
  if (glb.length > 3500000) throw Error(system.id + ' supera los 3,5 MB');
  await writeFile('public' + system.modelUrl, glb);
  console.log(system.id, nodes.length, 'mallas,', glb.length, 'bytes');
}
