export type AnatomicalSystemId =
  | 'esqueletico'
  | 'muscular'
  | 'cardiovascular'
  | 'nervioso'
  | 'organos';

export interface AnatomicalSystemEntry {
  id: AnatomicalSystemId;
  name: string;
  shortName: string;
  description: string;
  structureCount?: number;
  modelUrl?: string;
  comingSoon: boolean;
  phase: string;
}

export const ANATOMICAL_SYSTEMS: AnatomicalSystemEntry[] = [
  {
    id: 'esqueletico',
    name: 'Sistema Esquelético',
    shortName: 'Esqueleto',
    description: '242 estructuras óseas, cartílagos costales y discos intervertebrales con ficha clínica completa.',
    structureCount: 242,
    modelUrl: '/models/skeleton.glb',
    comingSoon: false,
    phase: 'Disponible',
  },
  {
    id: 'muscular',
    name: 'Sistema Muscular',
    shortName: 'Músculos',
    description: 'Capas superficiales y profundas con origen, inserción, acción biomecánica e inervación.',
    comingSoon: true,
    phase: 'Fase 2',
  },
  {
    id: 'cardiovascular',
    name: 'Sistema Cardiovascular',
    shortName: 'Cardiovascular',
    description: 'Corazón animado, grandes vasos, arco aórtico y circulación arterial y venosa por regiones.',
    comingSoon: true,
    phase: 'Fase 3',
  },
  {
    id: 'nervioso',
    name: 'Sistema Nervioso',
    shortName: 'Nervioso',
    description: 'Encéfalo, pares craneales, médula espinal y plexos braquial y lumbosacro.',
    comingSoon: true,
    phase: 'Fase 4',
  },
  {
    id: 'organos',
    name: 'Órganos y Vísceras',
    shortName: 'Vísceras',
    description: 'Aparato respiratorio, digestivo y genitourinario integrados por capas.',
    comingSoon: true,
    phase: 'Fase 5',
  },
];
