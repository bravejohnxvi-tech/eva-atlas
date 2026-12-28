import { BONES, REGION_ORDER, getRegionColorHex } from './bones';
import { CAMERA_PRESETS, CLINICAL_QUESTIONS, GUIDED_TOUR } from './quizAndTour';
import { BONE_TYPE_LABELS, DIVISION_LABELS, REGION_LABELS } from './types';
import {
  buildSystemIndexes,
  type AnatomyStructure,
  type AnimRole,
  type SystemDefinition,
} from '../anatomyTypes';

const structures: AnatomyStructure[] = BONES.map((bone) => {
  let baseColorHex = '#e6dac4';
  let roughness = 0.54;
  let animRole: AnimRole | undefined;

  if (bone.subgroup === 'Cartílagos costales') {
    baseColorHex = '#8eb5ac';
    roughness = 0.42;
    animRole = 'cartilage';
  } else if (bone.subgroup === 'Discos intervertebrales') {
    baseColorHex = '#7790a6';
    roughness = 0.48;
  } else if (bone.subgroup === 'Costillas') {
    animRole = 'rib';
  } else if (bone.subgroup === 'Esternón') {
    animRole = 'sternum';
  }

  return {
    id: bone.id,
    meshId: bone.id,
    systemId: 'esqueletico',
    fma: bone.fma,
    spanishName: bone.spanishName,
    latinName: bone.latinName,
    synonyms: bone.synonyms,
    firestoreRegion: bone.region,
    regionKey: bone.region,
    regionLabel: REGION_LABELS[bone.region],
    regionColor: getRegionColorHex(bone.region),
    subgroup: bone.subgroup,
    divisionLabel: DIVISION_LABELS[bone.division],
    typeLabel: BONE_TYPE_LABELS[bone.boneType],
    laterality: bone.laterality,
    pairId: bone.pairId,
    description: bone.description,
    keyPointsTitle: 'Accidentes Óseos Clave',
    keyPoints: bone.landmarks,
    relatedTitle: 'Articulaciones',
    relatedIds: bone.articulations,
    secondaryTitle: 'Inserciones Musculares',
    secondaryItems: bone.muscleAttachments,
    clinicalPearl: bone.clinicalPearl,
    baseColorHex,
    roughness,
    animRole,
  };
});

const { structureById, structureByMeshId } = buildSystemIndexes(structures);

export const SKELETAL_SYSTEM: SystemDefinition = {
  id: 'esqueletico',
  macroSystemId: 'locomotor',
  name: 'Sistema Esquelético',
  shortName: 'Esqueleto',
  tagline: 'Osteología completa de 1.º y 2.º año',
  description:
    '242 estructuras óseas, cartílagos costales y discos intervertebrales con reparos, articulaciones y correlación clínica.',
  accentHex: '#c2543e',
  modelUrl: '/models/skeleton.glb',
  canonicalSize: 4.1,
  useNativeTransform: true,
  defaultPresetId: 'anterior',
  animation: {
    id: 'breathing',
    label: 'Respiración',
    activeLabel: 'Respiración costal activa',
    tooltip: 'Animación fisiológica de respiración costal',
  },
  structures,
  structureById,
  structureByMeshId,
  regionOrder: REGION_ORDER.map((r) => ({
    key: r,
    label: REGION_LABELS[r],
    color: getRegionColorHex(r),
  })),
  cameraPresets: CAMERA_PRESETS,
  guidedTour: GUIDED_TOUR.map((stop) => ({
    id: stop.id,
    title: stop.title,
    subtitle: stop.subtitle,
    description: stop.description,
    presetId: stop.presetId,
    focusId: stop.focusBoneId,
    highlightIds: stop.highlightIds,
    studyTip: stop.studyTip,
  })),
  clinicalQuestions: CLINICAL_QUESTIONS.map((q) => ({
    id: q.id,
    targetId: q.targetBoneId,
    regionKey: q.region,
    vignette: q.vignette,
    question: q.question,
    options: q.options,
    explanation: q.explanation,
  })),
  divisionFilters: [
    { id: 'Esqueleto axial', label: 'Axial' },
    { id: 'Esqueleto apendicular', label: 'Apendicular' },
  ],
  attribution: {
    datasetLabel: 'BodyParts3D 3.0 (DBCLS)',
    licenseName: 'CC BY-SA 2.1 Japan',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en',
    repoUrl: 'https://github.com/organui/skeleton-3d',
    note: '242 estructuras óseas, discos intervertebrales y cartílagos costales. El modelo base no incluye cóccix, dientes ni huesecillos del oído.',
  },
};
