export type SystemId =
  | 'esqueletico'
  | 'muscular'
  | 'corazon'
  | 'vascular'
  | 'encefalo'
  | 'medula'
  | 'nariz'
  | 'laringe'
  | 'respiratorio'
  | 'estomago'
  | 'intestinos'
  | 'higado'
  | 'pancreas'
  | 'rinones'
  | 'vejiga'
  | 'tiroides'
  | 'suprarrenales'
  | 'bazo'
  | 'ganglio'
  | 'ojo'
  | 'oido'
  | 'piel'
  | 'utero'
  | 'prostata';

export type MacroSystemId =
  | 'locomotor'
  | 'cardiovascular'
  | 'nervioso'
  | 'respiratorio'
  | 'digestivo'
  | 'urinario'
  | 'endocrino'
  | 'linfatico'
  | 'sentidos'
  | 'reproductor';

export interface MacroSystemDefinition {
  id: MacroSystemId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  accentHex: string;
  iconKey: MacroSystemId;
  systemIds: SystemId[];
}

export type FirestoreRegion =
  | 'craneo'
  | 'columna'
  | 'torax'
  | 'miembro-superior'
  | 'pelvis-miembro-inferior'
  | 'muscular'
  | 'corazon'
  | 'vascular'
  | 'encefalo'
  | 'respiratorio'
  | 'medula'
  | 'digestivo'
  | 'urinario'
  | 'endocrino'
  | 'linfatico'
  | 'sentidos'
  | 'reproductor';

export const VALID_FIRESTORE_REGIONS: ReadonlySet<FirestoreRegion> = new Set([
  'craneo',
  'columna',
  'torax',
  'miembro-superior',
  'pelvis-miembro-inferior',
  'muscular',
  'corazon',
  'vascular',
  'encefalo',
  'respiratorio',
  'medula',
  'digestivo',
  'urinario',
  'endocrino',
  'linfatico',
  'sentidos',
  'reproductor',
]);

export type AnimRole =
  | 'rib'
  | 'cartilage'
  | 'sternum'
  | 'atrium'
  | 'ventricle'
  | 'great-vessel'
  | 'lung-lobe'
  | 'airway'
  | 'left-cortex'
  | 'artery'
  | 'vein'
  | 'muscle-agonist'
  | 'muscle-antagonist'
  | 'muscle-respiratory'
  | 'cord'
  | 'nerve-root'
  | 'vocal-fold'
  | 'larynx-muscle'
  | 'sinus'
  | 'gi-segment'
  | 'gland'
  | 'duct'
  | 'kidney'
  | 'ureter'
  | 'bladder'
  | 'capsule'
  | 'lymph-node-zone'
  | 'iris'
  | 'lens'
  | 'eye-muscle'
  | 'tympanum'
  | 'ossicle'
  | 'cochlea'
  | 'skin-vessel'
  | 'skin-appendage'
  | 'uterus-organ';

export type SystemAnimationId =
  | 'breathing'
  | 'muscle-contraction'
  | 'heartbeat'
  | 'pulse-wave'
  | 'reveal-brain'
  | 'neural-impulse'
  | 'ventilation'
  | 'phonation'
  | 'airflow'
  | 'peristalsis'
  | 'hepato-flow'
  | 'renal-flow'
  | 'bladder-cycle'
  | 'endocrine-pulse'
  | 'lymph-flow'
  | 'eye-reflex'
  | 'auditory-wave'
  | 'thermoregulation'
  | 'pelvic-perfusion';

export interface SystemAnimationConfig {
  id: SystemAnimationId;
  label: string;
  activeLabel: string;
  tooltip: string;
}

export interface AnatomyStructure {
  id: string;
  meshId: string;
  systemId: SystemId;
  fma: string;
  spanishName: string;
  latinName: string;
  synonyms: string[];
  firestoreRegion: FirestoreRegion;
  regionKey: string;
  regionLabel: string;
  regionColor: string;
  subgroup: string;
  divisionLabel: string;
  typeLabel: string;
  laterality: 'derecho' | 'izquierdo' | 'impar' | 'bilateral';
  pairId?: string;
  description: string;
  keyPointsTitle: string;
  keyPoints: string[];
  relatedTitle: string;
  relatedIds: string[];
  secondaryTitle: string;
  secondaryItems: string[];
  clinicalPearl: string;
  baseColorHex: string;
  roughness?: number;
  animRole?: AnimRole;
  animOrder?: number;
}

export interface SystemCameraPreset {
  id: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface SystemTourStop {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  presetId: string;
  focusId: string;
  highlightIds: string[];
  studyTip: string;
}

export interface SystemClinicalQuestion {
  id: string;
  targetId: string;
  regionKey: string;
  vignette: string;
  question: string;
  options: { id: string; label: string }[];
  explanation: string;
}

export interface SystemAttribution {
  datasetLabel: string;
  licenseName: string;
  licenseUrl: string;
  repoUrl: string;
  note: string;
}

export interface SystemDefinition {
  id: SystemId;
  macroSystemId: MacroSystemId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  accentHex: string;
  modelUrl: string;
  canonicalSize: number;
  useNativeTransform: boolean;
  defaultPresetId: string;
  animation?: SystemAnimationConfig;
  structures: AnatomyStructure[];
  structureById: Record<string, AnatomyStructure>;
  structureByMeshId: Record<string, AnatomyStructure>;
  regionOrder: { key: string; label: string; color: string }[];
  cameraPresets: SystemCameraPreset[];
  guidedTour: SystemTourStop[];
  clinicalQuestions: SystemClinicalQuestion[];
  divisionFilters: { id: string; label: string }[];
  attribution: SystemAttribution;
}

export function buildSystemIndexes(structures: AnatomyStructure[]): {
  structureById: Record<string, AnatomyStructure>;
  structureByMeshId: Record<string, AnatomyStructure>;
} {
  const structureById: Record<string, AnatomyStructure> = {};
  const structureByMeshId: Record<string, AnatomyStructure> = {};
  for (const s of structures) {
    structureById[s.id] = s;
    structureByMeshId[s.meshId] = s;
  }
  return { structureById, structureByMeshId };
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function searchStructures(
  query: string,
  pool: AnatomyStructure[]
): AnatomyStructure[] {
  const q = normalizeText(query);
  if (!q) return pool;
  return pool.filter((s) => {
    const haystack = [
      s.spanishName,
      s.latinName,
      s.fma,
      s.subgroup,
      s.regionLabel,
      ...s.synonyms,
      ...s.keyPoints,
    ]
      .map(normalizeText)
      .join(' ');
    return haystack.includes(q);
  });
}
