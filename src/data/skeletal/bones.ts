import { AXIAL_BONES } from './bonesAxial';
import { APPENDICULAR_BONES } from './bonesAppendicular';
import type { BoneRecord, BoneRegion } from './types';

export const BONES: BoneRecord[] = [...AXIAL_BONES, ...APPENDICULAR_BONES];

export const BONE_BY_ID: Record<string, BoneRecord> = Object.fromEntries(
  BONES.map((bone) => [bone.id, bone])
);

export const REGION_ORDER: BoneRegion[] = [
  'craneo',
  'columna',
  'torax',
  'miembro-superior',
  'pelvis-miembro-inferior',
];

export const BONES_BY_REGION: Record<BoneRegion, BoneRecord[]> = {
  craneo: BONES.filter((b) => b.region === 'craneo'),
  columna: BONES.filter((b) => b.region === 'columna'),
  torax: BONES.filter((b) => b.region === 'torax'),
  'miembro-superior': BONES.filter((b) => b.region === 'miembro-superior'),
  'pelvis-miembro-inferior': BONES.filter((b) => b.region === 'pelvis-miembro-inferior'),
};

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function searchBones(query: string, pool: BoneRecord[] = BONES): BoneRecord[] {
  const q = normalizeQuery(query);
  if (!q) return pool;
  return pool.filter((b) => {
    const haystack = [
      b.spanishName,
      b.latinName,
      b.fma,
      b.subgroup,
      ...b.synonyms,
      ...b.landmarks,
    ]
      .map(normalizeQuery)
      .join(' ');
    return haystack.includes(q);
  });
}

export function getRegionColorHex(region: BoneRegion): string {
  switch (region) {
    case 'craneo':
      return '#c2543e';
    case 'columna':
      return '#7c6a9a';
    case 'torax':
      return '#2f7d64';
    case 'miembro-superior':
      return '#b8862d';
    case 'pelvis-miembro-inferior':
      return '#a64d59';
  }
}
