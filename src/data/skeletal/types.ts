export type BoneRegion =
  | 'craneo'
  | 'columna'
  | 'torax'
  | 'miembro-superior'
  | 'pelvis-miembro-inferior';

export type BoneDivision = 'axial' | 'apendicular';

export type BoneType =
  | 'largo'
  | 'corto'
  | 'plano'
  | 'irregular'
  | 'sesamoideo'
  | 'cartilago';

export type Laterality = 'derecho' | 'izquierdo' | 'impar';

export type QuizMode = 'identificar-3d' | 'opcion-multiple' | 'clinico';

export type DisplayMode = 'normal' | 'xray' | 'isolate';

export type CutPlaneAxis = 'none' | 'sagital' | 'coronal' | 'transversal';

export interface BoneRecord {
  id: string;
  fma: string;
  spanishName: string;
  latinName: string;
  synonyms: string[];
  region: BoneRegion;
  subgroup: string;
  division: BoneDivision;
  boneType: BoneType;
  laterality: Laterality;
  pairId?: string;
  description: string;
  landmarks: string[];
  articulations: string[];
  muscleAttachments: string[];
  clinicalPearl: string;
}

export interface CameraPreset {
  id: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface GuidedTourStop {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  presetId: string;
  focusBoneId: string;
  highlightIds: string[];
  studyTip: string;
}

export interface ClinicalQuizQuestion {
  id: string;
  targetBoneId: string;
  region: BoneRegion;
  vignette: string;
  question: string;
  options: { id: string; label: string }[];
  explanation: string;
}

export const REGION_LABELS: Record<BoneRegion, string> = {
  craneo: 'Cráneo y Cara',
  columna: 'Columna Vertebral',
  torax: 'Tórax Óseo',
  'miembro-superior': 'Miembro Superior',
  'pelvis-miembro-inferior': 'Pelvis y Miembro Inferior',
};

export const BONE_TYPE_LABELS: Record<BoneType, string> = {
  largo: 'Hueso largo',
  corto: 'Hueso corto',
  plano: 'Hueso plano',
  irregular: 'Hueso irregular',
  sesamoideo: 'Hueso sesamoideo',
  cartilago: 'Cartílago / Disco',
};

export const DIVISION_LABELS: Record<BoneDivision, string> = {
  axial: 'Esqueleto axial',
  apendicular: 'Esqueleto apendicular',
};
