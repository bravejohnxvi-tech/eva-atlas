import { SKELETAL_SYSTEM } from './skeletal/system';
import { MUSCULAR_SYSTEM } from './muscular/system';
import { HEART_SYSTEM } from './cardiovascular/heartSystem';
import { VESSELS_SYSTEM } from './vascular/vesselsSystem';
import { BRAIN_SYSTEM } from './nervous/brainSystem';
import { SPINAL_CORD_SYSTEM } from './nervous/spinalCordSystem';
import { LARYNX_SYSTEM, NOSE_SYSTEM } from './respiratory/upperAirwaySystems';
import { LUNGS_SYSTEM } from './respiratory/lungsSystem';
import {
  INTESTINES_SYSTEM,
  LIVER_SYSTEM,
  PANCREAS_SYSTEM,
  STOMACH_SYSTEM,
} from './digestive/digestiveSystems';
import { BLADDER_SYSTEM, KIDNEYS_SYSTEM } from './urinary/urinarySystems';
import { ADRENALS_SYSTEM, THYROID_SYSTEM } from './endocrine/endocrineSystems';
import { LYMPH_NODE_SYSTEM, SPLEEN_SYSTEM } from './lymphatic/lymphaticSystems';
import { EAR_SYSTEM, EYE_SYSTEM, SKIN_SYSTEM } from './senses/sensesSystems';
import { PROSTATE_SYSTEM, UTERUS_SYSTEM } from './reproductive/reproductiveSystems';
import {
  searchStructures,
  type AnatomyStructure,
  type MacroSystemDefinition,
  type MacroSystemId,
  type SystemDefinition,
  type SystemId,
} from './anatomyTypes';

export const MACRO_SYSTEM_LIST: MacroSystemDefinition[] = [
  {
    id: 'locomotor',
    name: 'Sistema Locomotor',
    shortName: 'Locomotor',
    tagline: 'Osteología y miología del cuerpo completo',
    description: 'Soporte, palancas articulares y movimiento voluntario: 242 huesos/cartílagos y 177 músculos y tendones.',
    accentHex: '#c2543e',
    iconKey: 'locomotor',
    systemIds: ['esqueletico', 'muscular'],
  },
  {
    id: 'cardiovascular',
    name: 'Sistema Cardiovascular',
    shortName: 'Cardiovascular',
    tagline: 'Corazón, coronarias y grandes vasos',
    description: 'Bomba cardíaca a 72 lpm y la red arterial, venosa y portal sistémica del cuerpo humano.',
    accentHex: '#b54942',
    iconKey: 'cardiovascular',
    systemIds: ['corazon', 'vascular'],
  },
  {
    id: 'nervioso',
    name: 'Sistema Nervioso',
    shortName: 'Nervioso',
    tagline: 'Encéfalo, ventrículos, médula y plexos',
    description: 'Control cortical, estructuras profundas, LCR, eje vertebromedular, raíces C1–T2 y cola de caballo.',
    accentHex: '#a66d85',
    iconKey: 'nervioso',
    systemIds: ['encefalo', 'medula'],
  },
  {
    id: 'respiratorio',
    name: 'Sistema Respiratorio',
    shortName: 'Respiratorio',
    tagline: 'Nariz, laringe, tráquea y pulmones',
    description: 'Vía aérea superior completa, senos paranasales, fonación glótica y segmentación broncopulmonar.',
    accentHex: '#2f7d64',
    iconKey: 'respiratorio',
    systemIds: ['nariz', 'laringe', 'respiratorio'],
  },
  {
    id: 'digestivo',
    name: 'Sistema Digestivo',
    shortName: 'Digestivo',
    tagline: 'Tubo digestivo y glándulas anexas',
    description: 'Estómago y tronco celíaco, intestinos con tenias cólicas, hígado biliar/portal y páncreas.',
    accentHex: '#c26952',
    iconKey: 'digestivo',
    systemIds: ['estomago', 'intestinos', 'higado', 'pancreas'],
  },
  {
    id: 'urinario',
    name: 'Sistema Urinario',
    shortName: 'Urinario',
    tagline: 'Riñones, uréteres, vejiga y suelo pélvico',
    description: 'Filtración renal, peristalsis ureteral, músculo detrusor y hamaca del elevador del ano.',
    accentHex: '#9e4f47',
    iconKey: 'urinario',
    systemIds: ['rinones', 'vejiga'],
  },
  {
    id: 'endocrino',
    name: 'Sistema Endocrino',
    shortName: 'Endocrino',
    tagline: 'Tiroides, paratiroides y suprarrenales',
    description: 'Glándulas altamente vascularizadas y sus delicadas relaciones neurovasculares quirúrgicas.',
    accentHex: '#c9933c',
    iconKey: 'endocrino',
    systemIds: ['tiroides', 'suprarrenales'],
  },
  {
    id: 'linfatico',
    name: 'Sistema Linfático e Inmune',
    shortName: 'Linfático',
    tagline: 'Bazo y microanatomía ganglionar',
    description: 'Filtración hemática esplénica y arquitectura B/T del ganglio linfático con cápsula retráctil.',
    accentHex: '#7a5fa8',
    iconKey: 'linfatico',
    systemIds: ['bazo', 'ganglio'],
  },
  {
    id: 'sentidos',
    name: 'Sentidos Especiales y Piel',
    shortName: 'Sentidos',
    tagline: 'Ojo, oído completo y corte cutáneo 3D',
    description: 'Visión y musculatura ocular, audición/equilibrio y capas histológicas de la piel con anexos.',
    accentHex: '#4f7f99',
    iconKey: 'sentidos',
    systemIds: ['ojo', 'oido', 'piel'],
  },
  {
    id: 'reproductor',
    name: 'Sistema Reproductor',
    shortName: 'Reproductor',
    tagline: 'Útero, anexos, próstata y vía espermática',
    description: 'Anatomía pélvica femenina (27 estructuras con ligamentos) y masculina (13 estructuras urológicas).',
    accentHex: '#b85c6b',
    iconKey: 'reproductor',
    systemIds: ['utero', 'prostata'],
  },
];

export const MACRO_SYSTEM_REGISTRY: Record<MacroSystemId, MacroSystemDefinition> =
  Object.fromEntries(MACRO_SYSTEM_LIST.map((m) => [m.id, m])) as Record<
    MacroSystemId,
    MacroSystemDefinition
  >;

export const SYSTEM_LIST: SystemDefinition[] = [
  SKELETAL_SYSTEM,
  MUSCULAR_SYSTEM,
  HEART_SYSTEM,
  VESSELS_SYSTEM,
  BRAIN_SYSTEM,
  SPINAL_CORD_SYSTEM,
  NOSE_SYSTEM,
  LARYNX_SYSTEM,
  LUNGS_SYSTEM,
  STOMACH_SYSTEM,
  INTESTINES_SYSTEM,
  LIVER_SYSTEM,
  PANCREAS_SYSTEM,
  KIDNEYS_SYSTEM,
  BLADDER_SYSTEM,
  THYROID_SYSTEM,
  ADRENALS_SYSTEM,
  SPLEEN_SYSTEM,
  LYMPH_NODE_SYSTEM,
  EYE_SYSTEM,
  EAR_SYSTEM,
  SKIN_SYSTEM,
  UTERUS_SYSTEM,
  PROSTATE_SYSTEM,
];

export const SYSTEM_REGISTRY: Record<SystemId, SystemDefinition> =
  Object.fromEntries(SYSTEM_LIST.map((s) => [s.id, s])) as Record<
    SystemId,
    SystemDefinition
  >;

export function getMacroSystemFor(systemId: SystemId): MacroSystemDefinition {
  const sys = SYSTEM_REGISTRY[systemId];
  return MACRO_SYSTEM_REGISTRY[sys.macroSystemId];
}

export const ALL_STRUCTURES: AnatomyStructure[] = SYSTEM_LIST.flatMap((s) => s.structures);

export const TOTAL_STRUCTURE_COUNT = ALL_STRUCTURES.length;

export const TOTAL_CLINICAL_QUESTION_COUNT = SYSTEM_LIST.reduce(
  (sum, s) => sum + s.clinicalQuestions.length,
  0
);

export const TOTAL_TOUR_STOP_COUNT = SYSTEM_LIST.reduce(
  (sum, s) => sum + s.guidedTour.length,
  0
);

export function searchAllStructures(query: string, limit = 16): AnatomyStructure[] {
  return searchStructures(query, ALL_STRUCTURES).slice(0, limit);
}

export type {
  SystemId,
  SystemDefinition,
  MacroSystemId,
  MacroSystemDefinition,
  AnatomyStructure,
} from './anatomyTypes';
