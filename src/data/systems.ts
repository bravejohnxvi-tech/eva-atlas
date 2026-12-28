import { SKELETAL_SYSTEM } from './skeletal/system';
import { MUSCULAR_SYSTEM } from './muscular/system';
import { HEART_SYSTEM } from './cardiovascular/heartSystem';
import { VESSELS_SYSTEM } from './vascular/vesselsSystem';
import { BRAIN_SYSTEM } from './nervous/brainSystem';
import { LUNGS_SYSTEM } from './respiratory/lungsSystem';
import {
  searchStructures,
  type AnatomyStructure,
  type SystemDefinition,
  type SystemId,
} from './anatomyTypes';

export const SYSTEM_LIST: SystemDefinition[] = [
  SKELETAL_SYSTEM,
  MUSCULAR_SYSTEM,
  HEART_SYSTEM,
  VESSELS_SYSTEM,
  BRAIN_SYSTEM,
  LUNGS_SYSTEM,
];

export const SYSTEM_REGISTRY: Record<SystemId, SystemDefinition> = {
  esqueletico: SKELETAL_SYSTEM,
  muscular: MUSCULAR_SYSTEM,
  corazon: HEART_SYSTEM,
  vascular: VESSELS_SYSTEM,
  encefalo: BRAIN_SYSTEM,
  respiratorio: LUNGS_SYSTEM,
};

export const ALL_STRUCTURES: AnatomyStructure[] = SYSTEM_LIST.flatMap((s) => s.structures);

export const TOTAL_STRUCTURE_COUNT = ALL_STRUCTURES.length;

export function searchAllStructures(query: string, limit = 14): AnatomyStructure[] {
  return searchStructures(query, ALL_STRUCTURES).slice(0, limit);
}

export type { SystemId, SystemDefinition, AnatomyStructure } from './anatomyTypes';
