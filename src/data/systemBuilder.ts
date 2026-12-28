import {
  buildSystemIndexes,
  type AnatomyStructure,
  type AnimRole,
  type FirestoreRegion,
  type MacroSystemId,
  type SystemAnimationConfig,
  type SystemAttribution,
  type SystemCameraPreset,
  type SystemClinicalQuestion,
  type SystemDefinition,
  type SystemId,
  type SystemTourStop,
} from './anatomyTypes';

export interface RegionMeta {
  label: string;
  color: string;
  division: string;
}

export interface CompactStructureSpec {
  meshId: string;
  fma: string;
  es: string;
  la: string;
  regionKey: string;
  subgroup: string;
  typeLabel: string;
  laterality?: 'derecho' | 'izquierdo' | 'impar' | 'bilateral';
  color: string;
  roughness?: number;
  desc: string;
  keyPoints: string[];
  secondaryItems?: string[];
  pearl: string;
  synonyms?: string[];
  relatedMeshIds?: string[];
  animRole?: AnimRole;
  animOrder?: number;
}

export interface BuildSystemConfig {
  id: SystemId;
  macroSystemId: MacroSystemId;
  prefix: string;
  firestoreRegion: FirestoreRegion;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  accentHex: string;
  modelUrl: string;
  canonicalSize: number;
  useNativeTransform?: boolean;
  defaultPresetId?: string;
  animation: SystemAnimationConfig;
  keyPointsTitle: string;
  relatedTitle?: string;
  secondaryTitle?: string;
  regions: Record<string, RegionMeta>;
  specs: CompactStructureSpec[];
  cameraPresets: SystemCameraPreset[];
  guidedTour: (Omit<SystemTourStop, 'focusId' | 'highlightIds'> & {
    focusMeshId: string;
    highlightMeshIds: string[];
  })[];
  clinicalQuestions: (Omit<SystemClinicalQuestion, 'targetId' | 'options'> & {
    targetMeshId: string;
    options: { meshId: string; label: string }[];
  })[];
  divisionFilters: { id: string; label: string }[];
  attribution: SystemAttribution;
}

export function buildCompactSystem(cfg: BuildSystemConfig): SystemDefinition {
  const validMeshIds = new Set(cfg.specs.map((s) => s.meshId));

  const structures: AnatomyStructure[] = cfg.specs.map((spec) => {
    const reg = cfg.regions[spec.regionKey];
    const autoPeers = cfg.specs
      .filter((o) => o.subgroup === spec.subgroup && o.meshId !== spec.meshId)
      .slice(0, 4)
      .map((o) => o.meshId);
    const relMeshIds = (spec.relatedMeshIds ?? autoPeers).filter((m) =>
      validMeshIds.has(m)
    );

    return {
      id: `${cfg.prefix}-${spec.meshId}`,
      meshId: spec.meshId,
      systemId: cfg.id,
      fma: spec.fma,
      spanishName: spec.es,
      latinName: spec.la,
      synonyms: spec.synonyms ?? [spec.subgroup.toLowerCase(), spec.typeLabel.toLowerCase()],
      firestoreRegion: cfg.firestoreRegion,
      regionKey: spec.regionKey,
      regionLabel: reg.label,
      regionColor: reg.color,
      subgroup: spec.subgroup,
      divisionLabel: reg.division,
      typeLabel: spec.typeLabel,
      laterality: spec.laterality ?? 'impar',
      description: spec.desc,
      keyPointsTitle: cfg.keyPointsTitle,
      keyPoints: spec.keyPoints,
      relatedTitle: cfg.relatedTitle ?? 'Estructuras relacionadas',
      relatedIds: relMeshIds.map((m) => `${cfg.prefix}-${m}`),
      secondaryTitle: cfg.secondaryTitle ?? 'Contexto funcional',
      secondaryItems: spec.secondaryItems ?? [reg.label, spec.subgroup, reg.division],
      clinicalPearl: spec.pearl,
      baseColorHex: spec.color,
      roughness: spec.roughness ?? 0.5,
      animRole: spec.animRole,
      animOrder: spec.animOrder,
    };
  });

  const { structureById, structureByMeshId } = buildSystemIndexes(structures);

  return {
    id: cfg.id,
    macroSystemId: cfg.macroSystemId,
    name: cfg.name,
    shortName: cfg.shortName,
    tagline: cfg.tagline,
    description: cfg.description,
    accentHex: cfg.accentHex,
    modelUrl: cfg.modelUrl,
    canonicalSize: cfg.canonicalSize,
    useNativeTransform: cfg.useNativeTransform ?? false,
    defaultPresetId: cfg.defaultPresetId ?? cfg.cameraPresets[0].id,
    animation: cfg.animation,
    structures,
    structureById,
    structureByMeshId,
    regionOrder: Object.entries(cfg.regions).map(([key, meta]) => ({
      key,
      label: meta.label,
      color: meta.color,
    })),
    cameraPresets: cfg.cameraPresets,
    guidedTour: cfg.guidedTour.map((stop) => ({
      id: stop.id,
      title: stop.title,
      subtitle: stop.subtitle,
      description: stop.description,
      presetId: stop.presetId,
      focusId: `${cfg.prefix}-${stop.focusMeshId}`,
      highlightIds: stop.highlightMeshIds
        .filter((m) => validMeshIds.has(m))
        .map((m) => `${cfg.prefix}-${m}`),
      studyTip: stop.studyTip,
    })),
    clinicalQuestions: cfg.clinicalQuestions.map((q) => ({
      id: q.id,
      targetId: `${cfg.prefix}-${q.targetMeshId}`,
      regionKey: q.regionKey,
      vignette: q.vignette,
      question: q.question,
      options: q.options.map((o) => ({
        id: `${cfg.prefix}-${o.meshId}`,
        label: o.label,
      })),
      explanation: q.explanation,
    })),
    divisionFilters: cfg.divisionFilters,
    attribution: cfg.attribution,
  };
}
