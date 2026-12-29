import { NEUROMUSCULAR } from './histology/neuromuscular';
import { SKELETAL_SYSTEM } from './skeletal/system';
import { MUSCULAR_SYSTEM } from './muscular/system';
import { JOINTS_SYSTEM } from './locomotor/jointsSystem';
import { HEART_SYSTEM } from './cardiovascular/heartSystem';
import { VESSELS_SYSTEM } from './vascular/vesselsSystem';
import { BRAIN_SYSTEM } from './nervous/brainSystem';
import { SPINAL_CORD_SYSTEM } from './nervous/spinalCordSystem';
import { NERVES_SYSTEM } from './nervous/nervesSystem';
import { LARYNX_SYSTEM, NOSE_SYSTEM } from './respiratory/upperAirwaySystems';
import { LUNGS_SYSTEM } from './respiratory/lungsSystem';
import { DIAPHRAGM_SYSTEM } from './respiratory/diaphragmSystem';
import {
  INTESTINES_SYSTEM,
  LIVER_SYSTEM,
  PANCREAS_SYSTEM,
  STOMACH_SYSTEM,
} from './digestive/digestiveSystems';
import {
  ESOPHAGUS_SYSTEM,
  GALLBLADDER_SYSTEM,
  PHARYNX_SYSTEM,
  SALIVARY_SYSTEM,
  TEETH_SYSTEM,
  TONGUE_SYSTEM,
} from './digestive/oralDigestiveSystems';
import { BLADDER_SYSTEM, KIDNEYS_SYSTEM } from './urinary/urinarySystems';
import { ADRENALS_SYSTEM, THYROID_SYSTEM } from './endocrine/endocrineSystems';
import { PINEAL_SYSTEM, PITUITARY_SYSTEM } from './endocrine/neuroEndocrineSystems';
import { LYMPH_NODE_SYSTEM, SPLEEN_SYSTEM } from './lymphatic/lymphaticSystems';
import { THYMUS_SYSTEM, TONSILS_SYSTEM } from './lymphatic/immuneExtraSystems';
import { EAR_SYSTEM, EYE_SYSTEM, SKIN_SYSTEM } from './senses/sensesSystems';
import { PROSTATE_SYSTEM, UTERUS_SYSTEM } from './reproductive/reproductiveSystems';
import {
  BONE_MARROW_SYSTEM,
  CELL_SYSTEM,
  LIVER_LOBULE_SYSTEM,
} from './histology/histologySystems';
import { BREAST_SYSTEM, PLACENTA_SYSTEM } from './maternal/maternalSystems';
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
    tagline: 'Osteología, miología y articulaciones',
    description: 'Soporte, palancas articulares y movimiento voluntario: 242 huesos/cartílagos, 177 músculos/tendones y 197 articulaciones/ligamentos.',
    accentHex: '#c2543e',
    iconKey: 'locomotor',
    systemIds: ['esqueletico', 'muscular', 'articulaciones'],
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
    tagline: 'Encéfalo, médula espinal y nervios periféricos',
    description: 'Control cortical, estructuras profundas, LCR, eje vertebromedular, raíces C1–T2, cola de caballo y plexos nerviosos periféricos.',
    accentHex: '#a66d85',
    iconKey: 'nervioso',
    systemIds: ['encefalo', 'medula', 'nervios'],
  },
  {
    id: 'respiratorio',
    name: 'Sistema Respiratorio',
    shortName: 'Respiratorio',
    tagline: 'Nariz, laringe, pulmones y diafragma',
    description: 'Vía aérea superior completa, senos paranasales, fonación glótica, segmentación broncopulmonar y bomba diafragmática.',
    accentHex: '#2f7d64',
    iconKey: 'respiratorio',
    systemIds: ['nariz', 'laringe', 'respiratorio', 'diafragma'],
  },
  {
    id: 'digestivo',
    name: 'Sistema Digestivo',
    shortName: 'Digestivo',
    tagline: 'Cavidad oral, tubo digestivo y glándulas anexas',
    description: 'Arcadas dentarias, lengua, salivales, faringe, esófago, estómago, intestinos, hígado, vesícula biliar y páncreas.',
    accentHex: '#c26952',
    iconKey: 'digestivo',
    systemIds: [
      'dientes',
      'lengua',
      'salivales',
      'faringe',
      'esofago',
      'estomago',
      'intestinos',
      'higado',
      'vesicula',
      'pancreas',
    ],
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
    tagline: 'Hipófisis, pineal, tiroides y suprarrenales',
    description: 'Eje neuroendocrino central (hipófisis y glándula pineal) y glándulas cervicales/retroperitoneales vascularizadas.',
    accentHex: '#c9933c',
    iconKey: 'endocrino',
    systemIds: ['hipofisis', 'pineal', 'tiroides', 'suprarrenales'],
  },
  {
    id: 'linfatico',
    name: 'Sistema Linfático e Inmune',
    shortName: 'Linfático',
    tagline: 'Timo, bazo, ganglio y amígdalas',
    description: 'Maduración linfocitaria T tímica, filtración esplénica, microanatomía ganglionar y anillo linfático de Waldeyer.',
    accentHex: '#7a5fa8',
    iconKey: 'linfatico',
    systemIds: ['timo', 'bazo', 'ganglio', 'amigdalas'],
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
  {
    id: 'histologia',
    name: 'Histología y Célula',
    shortName: 'Histología',
    tagline: 'Célula, tejidos y transmisión neuromuscular',
    description: 'Microanatomía tridimensional esencial de 1.º y 2.º año: organelos celulares, unidad sinusoidal hepática, hematopoyesis y recorrido del axón al sarcómero.',
    accentHex: '#6e5f9e',
    iconKey: 'histologia',
    systemIds: ['celula', 'lobulillo', 'medula-osea', ...NEUROMUSCULAR.map(s => s.id)],
  },
  {
    id: 'materno-fetal',
    name: 'Embriología y Materno-Fetal',
    shortName: 'Materno-Fetal',
    tagline: 'Placenta y glándula mamaria',
    description: 'Intercambio fetomaterno placentario y arquitectura ducto-lobulillar de la mama.',
    accentHex: '#b85c6b',
    iconKey: 'materno-fetal',
    systemIds: ['placenta', 'mama'],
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
  JOINTS_SYSTEM,
  HEART_SYSTEM,
  VESSELS_SYSTEM,
  BRAIN_SYSTEM,
  SPINAL_CORD_SYSTEM,
  NERVES_SYSTEM,
  NOSE_SYSTEM,
  LARYNX_SYSTEM,
  LUNGS_SYSTEM,
  DIAPHRAGM_SYSTEM,
  TEETH_SYSTEM,
  TONGUE_SYSTEM,
  SALIVARY_SYSTEM,
  PHARYNX_SYSTEM,
  ESOPHAGUS_SYSTEM,
  STOMACH_SYSTEM,
  INTESTINES_SYSTEM,
  LIVER_SYSTEM,
  GALLBLADDER_SYSTEM,
  PANCREAS_SYSTEM,
  KIDNEYS_SYSTEM,
  BLADDER_SYSTEM,
  PITUITARY_SYSTEM,
  PINEAL_SYSTEM,
  THYROID_SYSTEM,
  ADRENALS_SYSTEM,
  THYMUS_SYSTEM,
  SPLEEN_SYSTEM,
  LYMPH_NODE_SYSTEM,
  TONSILS_SYSTEM,
  EYE_SYSTEM,
  EAR_SYSTEM,
  SKIN_SYSTEM,
  UTERUS_SYSTEM,
  PROSTATE_SYSTEM,
  CELL_SYSTEM,
  LIVER_LOBULE_SYSTEM,
  BONE_MARROW_SYSTEM,
  ...NEUROMUSCULAR,
  PLACENTA_SYSTEM,
  BREAST_SYSTEM,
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
