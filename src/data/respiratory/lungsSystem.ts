import {
  buildSystemIndexes,
  type AnatomyStructure,
  type SystemDefinition,
} from '../anatomyTypes';

const COLOR_AIRWAY = '#899bb0';
const COLOR_RIGHT = '#c98e7c';
const COLOR_LEFT = '#b87f74';

interface LungSpec {
  id: string;
  meshId: string;
  es: string;
  la: string;
  regionKey: 'vias' | 'der' | 'izq';
  subgroup: string;
  color: string;
  desc: string;
  pearl: string;
  lat: 'derecho' | 'izquierdo' | 'impar';
}

const SPECS: LungSpec[] = [
  // Airways
  {
    id: 'res-trachea',
    meshId: 'FMA7394',
    es: 'Tráquea',
    la: 'Trachea',
    regionKey: 'vias',
    subgroup: 'Tráquea y Bronquios',
    color: COLOR_AIRWAY,
    lat: 'impar',
    desc: 'Conducto fibrocartilaginoso de 10–12 cm reforzado por 16–20 anillos incompletos en «C» de cartílago hialino. Desciende desde C6 (cartílago cricoides) hasta la carina (T4–T5).',
    pearl: 'La pared posterior carece de cartílago (músculo traqueal) permitiendo el paso del bolo alimenticio por el esófago. El nivel T4–T5 marca la bifurcación traqueal (carina).',
  },
  {
    id: 'res-right-bronchial-tree',
    meshId: 'FMA26661',
    es: 'Árbol bronquial derecho',
    la: 'Arbor bronchialis dexter',
    regionKey: 'vias',
    subgroup: 'Tráquea y Bronquios',
    color: '#7a8ea3',
    lat: 'derecho',
    desc: 'El bronquio principal derecho es más corto, más ancho y más vertical que el izquierdo. Pasa por debajo del arco de la vena ácigos y se divide en bronquios lobares superior, medio e inferior.',
    pearl: 'Debido a su orientación más vertical y mayor diámetro, los cuerpos extraños aspirados y la intubación selectiva accidental suelen dirigirse al bronquio derecho.',
  },
  {
    id: 'res-left-bronchial-tree',
    meshId: 'FMA26662',
    es: 'Árbol bronquial izquierdo',
    la: 'Arbor bronchialis sinister',
    regionKey: 'vias',
    subgroup: 'Tráquea y Bronquios',
    color: '#73879c',
    lat: 'izquierdo',
    desc: 'Más largo, estrecho y horizontal que el derecho al pasar bajo el arco aórtico y delante del esófago. Se divide en bronquios lobares superior e inferior.',
    pearl: 'La relación superior del bronquio principal izquierdo con el arco aórtico explica la compresión bronquial en aneurismas aórticos o adenopatías subcarinales.',
  },
  // Right Lung (9 segments present in model; medial basal absent in mesh)
  {
    id: 'res-right-apical',
    meshId: 'FMA7338',
    es: 'Segmento apical derecho (S1)',
    la: 'Segmentum apicale dextrum',
    regionKey: 'der',
    subgroup: 'Lóbulo superior derecho',
    color: '#d49a89',
    lat: 'derecho',
    desc: 'Porción más superior del vértice pulmonar derecho, situada por encima de la 1.ª costilla y en relación con los vasos subclavios y el plexo braquial.',
    pearl: 'Un tumor en el vértice pulmonar (tumor de Pancoast) puede invadir el plexo braquial (C8–T1) y la cadena simpática cervical causando síndrome de Horner.',
  },
  {
    id: 'res-right-posterior',
    meshId: 'FMA7339',
    es: 'Segmento posterior derecho (S2)',
    la: 'Segmentum posterius dextrum',
    regionKey: 'der',
    subgroup: 'Lóbulo superior derecho',
    color: '#cf9382',
    lat: 'derecho',
    desc: 'Ocupa la región posterosuperior del lóbulo superior derecho sobre la fisura oblicua.',
    pearl: 'Junto con el segmento superior del lóbulo inferior (S6), es un sitio frecuente de neumonía por aspiración en pacientes acostados en decúbito supino.',
  },
  {
    id: 'res-right-anterior',
    meshId: 'FMA7359',
    es: 'Segmento anterior derecho (S3)',
    la: 'Segmentum anterius dextrum',
    regionKey: 'der',
    subgroup: 'Lóbulo superior derecho',
    color: '#d9a191',
    lat: 'derecho',
    desc: 'Segmento anteroinferior del lóbulo superior derecho, limitado abajo por la fisura horizontal (menor).',
    pearl: 'Se ausculta en la pared torácica anterior superior derecha (infraclavicular) entre la 1.ª y 4.ª costillas.',
  },
  {
    id: 'res-right-lateral',
    meshId: 'FMA7361',
    es: 'Segmento lateral derecho (S4)',
    la: 'Segmentum laterale (lobus medius)',
    regionKey: 'der',
    subgroup: 'Lóbulo medio derecho',
    color: '#c28876',
    lat: 'derecho',
    desc: 'Porción posterolateral del lóbulo medio derecho (exclusivo del pulmón derecho), enmarcado entre las fisuras horizontal y oblicua.',
    pearl: 'El lóbulo medio derecho es propenso a atelectasia (síndrome del lóbulo medio) por compresión extrínseca de su bronquio estrecho rodeado de ganglios linfáticos.',
  },
  {
    id: 'res-right-medial',
    meshId: 'FMA7360',
    es: 'Segmento medial derecho (S5)',
    la: 'Segmentum mediale (lobus medius)',
    regionKey: 'der',
    subgroup: 'Lóbulo medio derecho',
    color: '#bd816f',
    lat: 'derecho',
    desc: 'Segmento anteromedial del lóbulo medio en contacto directo con el borde derecho del corazón.',
    pearl: 'Una consolidación del lóbulo medio borra el borde cardíaco derecho en la radiografía PA de tórax («signo de la silueta» positivo).',
  },
  {
    id: 'res-right-superior',
    meshId: 'FMA7366',
    es: 'Segmento superior inferior der. (S6)',
    la: 'Segmentum superius dextrum (lobus inf.)',
    regionKey: 'der',
    subgroup: 'Lóbulo inferior derecho',
    color: '#b07868',
    lat: 'derecho',
    desc: 'Segmento apical del lóbulo inferior derecho, situado en posición posterior a nivel interescapular.',
    pearl: 'Es el sitio predilecto de abscesos pulmonares y neumonía aspirativa en pacientes encamados en decúbito supino.',
  },
  {
    id: 'res-right-anterior-basal',
    meshId: 'FMA7364',
    es: 'Segmento basal anterior derecho (S8)',
    la: 'Segmentum basale anterius dextrum',
    regionKey: 'der',
    subgroup: 'Lóbulo inferior derecho',
    color: '#a87061',
    lat: 'derecho',
    desc: 'Región basal anterior del lóbulo inferior derecho apoyada sobre la cúpula diafragmática y el hígado.',
    pearl: 'En el modelo base de BodyParts3D 4.3 no se incluye por separado la malla del segmento basal medial (S7).',
  },
  {
    id: 'res-right-lateral-basal',
    meshId: 'FMA7363',
    es: 'Segmento basal lateral derecho (S9)',
    la: 'Segmentum basale laterale dextrum',
    regionKey: 'der',
    subgroup: 'Lóbulo inferior derecho',
    color: '#9e6859',
    lat: 'derecho',
    desc: 'Segmento lateral basal del lóbulo inferior derecho que se proyecta hacia el receso costodiafragmático.',
    pearl: 'Los derrames pleurales pequeños se acumulan primero en el receso costodiafragmático borrando el ángulo costofrénico lateral.',
  },
  {
    id: 'res-right-posterior-basal',
    meshId: 'FMA7362',
    es: 'Segmento basal posterior derecho (S10)',
    la: 'Segmentum basale posterius dextrum',
    regionKey: 'der',
    subgroup: 'Lóbulo inferior derecho',
    color: '#945f51',
    lat: 'derecho',
    desc: 'Segmento más posterior y caudal del pulmón derecho, apoyado en la vertiente posterior del diafragma.',
    pearl: 'Debe auscultarse siempre en la base dorsal del tórax; las consolidaciones aquí borran la cúpula diafragmática pero preservan el borde cardíaco.',
  },
  // Left Lung (8 segments)
  {
    id: 'res-left-apicoposterior',
    meshId: 'FMA7372',
    es: 'Segmento apicoposterior izquierdo (S1+2)',
    la: 'Segmentum apicoposterius sinistrum',
    regionKey: 'izq',
    subgroup: 'Lóbulo superior izquierdo',
    color: '#cc8f82',
    lat: 'izquierdo',
    desc: 'Segmento combinado típico del pulmón izquierdo que reúne las porciones apical y posterior del lóbulo superior.',
    pearl: 'La reactivación de tuberculosis pulmonar muestra predilección clásica por los segmentos apicales y posteriores por su alta relación V/Q (mayor presión de O₂).',
  },
  {
    id: 'res-left-anterior',
    meshId: 'FMA7373',
    es: 'Segmento anterior izquierdo (S3)',
    la: 'Segmentum anterius sinistrum',
    regionKey: 'izq',
    subgroup: 'Lóbulo superior izquierdo',
    color: '#c4877a',
    lat: 'izquierdo',
    desc: 'Ocupa la cara anterior superior del pulmón izquierdo por encima de la língula.',
    pearl: 'Recuerda que el pulmón izquierdo solo tiene dos lóbulos (superior e inferior) separados por una única fisura oblicua.',
  },
  {
    id: 'res-left-superior-lingular',
    meshId: 'FMA7374',
    es: 'Segmento lingular superior (S4)',
    la: 'Segmentum lingulare superius',
    regionKey: 'izq',
    subgroup: 'Língula (lóbulo sup. izq.)',
    color: '#b87b6f',
    lat: 'izquierdo',
    desc: 'Porción superior de la língula, homóloga embriológica del lóbulo medio derecho, ubicada sobre la escotadura cardíaca.',
    pearl: 'La língula abraza lateralmente el ápex y borde izquierdo del corazón.',
  },
  {
    id: 'res-left-inferior-lingular',
    meshId: 'FMA7375',
    es: 'Segmento lingular inferior (S5)',
    la: 'Segmentum lingulare inferius',
    regionKey: 'izq',
    subgroup: 'Língula (lóbulo sup. izq.)',
    color: '#ad7165',
    lat: 'izquierdo',
    desc: 'Porción inferior en lengüeta del lóbulo superior izquierdo adyacente al ventrículo izquierdo.',
    pearl: 'Una neumonía en la língula borra el borde cardíaco izquierdo en la radiografía de tórax («signo de la silueta» izquierdo).',
  },
  {
    id: 'res-left-superior',
    meshId: 'FMA7376',
    es: 'Segmento superior inferior izq. (S6)',
    la: 'Segmentum superius sinistrum (lobus inf.)',
    regionKey: 'izq',
    subgroup: 'Lóbulo inferior izquierdo',
    color: '#a36b5f',
    lat: 'izquierdo',
    desc: 'Segmento dorsal y superior del lóbulo inferior izquierdo, situado debajo de la fisura oblicua.',
    pearl: 'Cada segmento broncopulmonar constituye una unidad piramidal quirúrgicamente resecable con su propio bronquio terciario y arteria.',
  },
  {
    id: 'res-left-anterior-basal',
    meshId: 'FMA7378',
    es: 'Segmento basal anterior izquierdo (S8)',
    la: 'Segmentum basale anterius sinistrum',
    regionKey: 'izq',
    subgroup: 'Lóbulo inferior izquierdo',
    color: '#996357',
    lat: 'izquierdo',
    desc: 'Segmento anterobasal del lóbulo inferior izquierdo relacionado con la cúpula diafragmática izquierda y el fondo gástrico.',
    pearl: 'En el pulmón izquierdo es frecuente la fusión de los segmentos basales medial y anterior en un tronco común (S7+8).',
  },
  {
    id: 'res-left-lateral-basal',
    meshId: 'FMA7379',
    es: 'Segmento basal lateral izquierdo (S9)',
    la: 'Segmentum basale laterale sinistrum',
    regionKey: 'izq',
    subgroup: 'Lóbulo inferior izquierdo',
    color: '#8f5a4f',
    lat: 'izquierdo',
    desc: 'Ocupa la pared lateral baja del lóbulo inferior izquierdo en el receso costodiafragmático.',
    pearl: 'La toracocentesis o drenaje pleural se realiza habitualmente en el triángulo de seguridad (5.º EIC línea axilar media) por encima del borde superior de la costilla inferior.',
  },
  {
    id: 'res-left-posterior-basal',
    meshId: 'FMA7380',
    es: 'Segmento basal posterior izquierdo (S10)',
    la: 'Segmentum basale posterius sinistrum',
    regionKey: 'izq',
    subgroup: 'Lóbulo inferior izquierdo',
    color: '#855248',
    lat: 'izquierdo',
    desc: 'Porción más caudal y dorsal del pulmón izquierdo sobre el seno costodiafragmático posterior.',
    pearl: 'En la auscultación dorsal inferior, la matidez a la percusión y la abolición del murmullo vesicular orientan a derrame pleural.',
  },
];

const LUNGS_STRUCTURES: AnatomyStructure[] = SPECS.map((s) => {
  const isAirway = s.regionKey === 'vias';
  const relatedIds = isAirway
    ? SPECS.filter((x) => x.regionKey === 'vias' && x.id !== s.id).map((x) => x.id)
    : [
        s.regionKey === 'der' ? 'res-right-bronchial-tree' : 'res-left-bronchial-tree',
        ...SPECS.filter((x) => x.subgroup === s.subgroup && x.id !== s.id).map((x) => x.id),
      ].slice(0, 4);

  return {
    id: s.id,
    meshId: s.meshId,
    systemId: 'respiratorio',
    fma: s.meshId,
    spanishName: s.es,
    latinName: s.la,
    synonyms: [s.meshId, s.subgroup.toLowerCase()],
    firestoreRegion: 'respiratorio',
    regionKey: s.regionKey,
    regionLabel:
      s.regionKey === 'vias'
        ? 'Vías Aéreas'
        : s.regionKey === 'der'
          ? 'Pulmón Derecho'
          : 'Pulmón Izquierdo',
    regionColor:
      s.regionKey === 'vias'
        ? COLOR_AIRWAY
        : s.regionKey === 'der'
          ? COLOR_RIGHT
          : COLOR_LEFT,
    subgroup: s.subgroup,
    divisionLabel: isAirway ? 'Vía aérea de conducción' : 'Parénquima pulmonar',
    typeLabel: isAirway ? 'Conducto aéreo' : 'Segmento broncopulmonar',
    laterality: s.lat,
    description: s.desc,
    keyPointsTitle: 'Puntos Anatómicos Clave',
    keyPoints: isAirway
      ? [
          'Cartílago hialino que mantiene la permeabilidad aérea',
          'Epitelio respiratorio pseudoestratificado ciliado',
          'Bifurcación en bronquios lobares y segmentarios',
        ]
      : [
          'Unidad funcional piramidal independiente',
          'Irrigación propia por arteria segmentaria (rama pulmonar)',
          'Drenaje venoso por venas intersegmentarias (plano de resección)',
        ],
    relatedTitle: 'Estructuras Relacionadas',
    relatedIds,
    secondaryTitle: 'Proyección Torácica',
    secondaryItems: isAirway
      ? ['Mediastino superior y medio', 'Nivel carina: T4–T5 (ángulo de Louis)']
      : [s.subgroup, s.lat === 'derecho' ? 'Hemotórax derecho (3 lóbulos)' : 'Hemotórax izquierdo (2 lóbulos)'],
    clinicalPearl: s.pearl,
    baseColorHex: s.color,
    roughness: isAirway ? 0.48 : 0.62,
    animRole: isAirway ? 'airway' : 'lung-lobe',
  };
});

const { structureById, structureByMeshId } = buildSystemIndexes(LUNGS_STRUCTURES);

export const LUNGS_SYSTEM: SystemDefinition = {
  id: 'respiratorio',
  macroSystemId: 'respiratorio',
  name: 'Sistema Respiratorio',
  shortName: 'Pulmones',
  tagline: 'Tráquea, bronquios y segmentación',
  description:
    '20 estructuras: tráquea, árboles bronquiales y 17 segmentos broncopulmonares con ventilación pulmonar animada.',
  accentHex: '#2f7d64',
  modelUrl: '/models/lungs.glb',
  canonicalSize: 3.4,
  useNativeTransform: false,
  defaultPresetId: 'anterior',
  animation: {
    id: 'ventilation',
    label: 'Ventilación',
    activeLabel: 'Ventilación pulmonar activa',
    tooltip: 'Expansión inspiratoria rítmica de los segmentos pulmonares',
  },
  structures: LUNGS_STRUCTURES,
  structureById,
  structureByMeshId,
  regionOrder: [
    { key: 'vias', label: 'Vías Aéreas', color: COLOR_AIRWAY },
    { key: 'der', label: 'Pulmón Derecho', color: COLOR_RIGHT },
    { key: 'izq', label: 'Pulmón Izquierdo', color: COLOR_LEFT },
  ],
  cameraPresets: [
    { id: 'anterior', label: 'Vista anterior', shortLabel: 'Anterior', position: [0.25, 0.2, 5.4], target: [0, 0, 0] },
    { id: 'posterior', label: 'Vista posterior', shortLabel: 'Posterior', position: [0, 0.2, -5.4], target: [0, 0, 0] },
    { id: 'lateral-der', label: 'Pulmón derecho (3 lóbulos)', shortLabel: 'Der. (3)', position: [-5.1, 0.15, 0.4], target: [0.3, 0, 0] },
    { id: 'lateral-izq', label: 'Pulmón izquierdo (2 lóbulos)', shortLabel: 'Izq. (2)', position: [5.1, 0.15, 0.4], target: [-0.3, 0, 0] },
    { id: 'arbol-bronquial', label: 'Tráquea y bronquios', shortLabel: 'Bronquios', position: [0, 0.8, 3.8], target: [0, 0.45, 0] },
  ],
  guidedTour: [
    {
      id: 'lg-1',
      title: 'Tráquea y Bifurcación Carinal',
      subtitle: 'Parada 1 de 4 · Vía aérea superior',
      description: 'La tráquea desciende por la línea media y se bifurca en la carina (T4–T5). El bronquio derecho es más corto, ancho y vertical.',
      presetId: 'arbol-bronquial',
      focusId: 'res-trachea',
      highlightIds: ['res-trachea', 'res-right-bronchial-tree', 'res-left-bronchial-tree'],
      studyTip: 'Activa «Rayos X» o «Desarmar» para inspeccionar el árbol bronquial completo dentro del parénquima.',
    },
    {
      id: 'lg-2',
      title: 'Pulmón Derecho: Lóbulo Medio Exclusivo',
      subtitle: 'Parada 2 de 4 · 3 lóbulos',
      description: 'Presenta fisura oblicua y fisura horizontal que delimitan los segmentos lateral (S4) y medial (S5) del lóbulo medio.',
      presetId: 'lateral-der',
      focusId: 'res-right-medial',
      highlightIds: ['res-right-lateral', 'res-right-medial'],
      studyTip: 'La consolidación del segmento medial borra el borde cardíaco derecho en radiografía.',
    },
    {
      id: 'lg-3',
      title: 'Pulmón Izquierdo y Língula',
      subtitle: 'Parada 3 de 4 · 2 lóbulos',
      description: 'En el lado izquierdo no existe lóbulo medio: su homólogo es la língula (S4–S5) perteneciente al lóbulo superior izquierdo.',
      presetId: 'lateral-izq',
      focusId: 'res-left-inferior-lingular',
      highlightIds: ['res-left-superior-lingular', 'res-left-inferior-lingular'],
      studyTip: 'Activa «Ventilación» para ver cómo ambos pulmones se expanden hacia adelante y lateralmente.',
    },
    {
      id: 'lg-4',
      title: 'Segmentos Posteriores y Aspiración',
      subtitle: 'Parada 4 de 4 · Clínica pulmonar',
      description: 'El segmento superior del lóbulo inferior (S6) y el posterior superior (S2) recogen con frecuencia material aspirado en decúbito supino.',
      presetId: 'posterior',
      focusId: 'res-right-superior',
      highlightIds: ['res-right-posterior', 'res-right-superior', 'res-left-superior'],
      studyTip: 'Recuerda revisar los ángulos costodiafragmáticos en las bases posteriores.',
    },
  ],
  clinicalQuestions: [
    {
      id: 'lcq-1',
      targetId: 'res-right-bronchial-tree',
      regionKey: 'vias',
      vignette: 'Un niño inhala accidentalmente un maní mientras juega. La radiografía muestra hiperinsuflación de un hemitórax.',
      question: '¿A qué bronquio principal caen con mayor frecuencia los cuerpos extraños aspirados?',
      options: [
        { id: 'res-right-bronchial-tree', label: 'Árbol bronquial derecho' },
        { id: 'res-left-bronchial-tree', label: 'Árbol bronquial izquierdo' },
        { id: 'res-trachea', label: 'Tráquea distal' },
        { id: 'res-left-superior-lingular', label: 'Segmento lingular superior' },
      ],
      explanation: 'El bronquio principal derecho es más corto, ancho y vertical, alineándose casi en línea recta con la tráquea.',
    },
    {
      id: 'lcq-2',
      targetId: 'res-right-medial',
      regionKey: 'der',
      vignette: 'En una radiografía PA de tórax de un paciente con fiebre y tos, se observa un infiltrado que borra el borde cardíaco derecho (signo de la silueta).',
      question: '¿Qué segmento del lóbulo medio contacta con el borde derecho del corazón?',
      options: [
        { id: 'res-right-medial', label: 'Segmento medial derecho (S5)' },
        { id: 'res-right-apical', label: 'Segmento apical derecho (S1)' },
        { id: 'res-right-posterior-basal', label: 'Segmento basal posterior (S10)' },
        { id: 'res-left-anterior', label: 'Segmento anterior izquierdo (S3)' },
      ],
      explanation: 'El segmento medial del lóbulo medio derecho se apoya directamente contra la aurícula derecha.',
    },
    {
      id: 'lcq-3',
      targetId: 'res-left-inferior-lingular',
      regionKey: 'izq',
      vignette: 'Paciente con neumonía que en la placa de tórax presenta borramiento del borde cardíaco izquierdo.',
      question: '¿Qué estructura es homóloga del lóbulo medio en el pulmón izquierdo?',
      options: [
        { id: 'res-left-inferior-lingular', label: 'Língula (inferior/superior)' },
        { id: 'res-left-apicoposterior', label: 'Segmento apicoposterior' },
        { id: 'res-left-posterior-basal', label: 'Segmento basal posterior' },
        { id: 'res-right-lateral', label: 'Segmento lateral derecho' },
      ],
      explanation: 'La língula del lóbulo superior izquierdo (S4–S5) contacta con el borde ventricular izquierdo.',
    },
    {
      id: 'lcq-4',
      targetId: 'res-right-apical',
      regionKey: 'der',
      vignette: 'Fumador crónico con dolor en el hombro derecho, atrofia intrínseca de la mano y ptosis/miosis ipsilateral (tumor de Pancoast).',
      question: '¿Qué segmento pulmonar se sitúa en el vértice junto al plexo braquial y la cadena simpática?',
      options: [
        { id: 'res-right-apical', label: 'Segmento apical derecho (S1)' },
        { id: 'res-right-lateral-basal', label: 'Segmento basal lateral (S9)' },
        { id: 'res-right-medial', label: 'Segmento medial (S5)' },
        { id: 'res-trachea', label: 'Tráquea' },
      ],
      explanation: 'El tumor de Pancoast se ubica en el vértice pulmonar (segmento apical S1) e invade las estructuras del estrecho torácico superior.',
    },
    {
      id: 'lcq-5',
      targetId: 'res-right-superior',
      regionKey: 'der',
      vignette: 'Paciente hospitalizado acostado en decúbito supino sufre una broncoaspiración seguida de absceso pulmonar.',
      question: '¿Qué segmento del lóbulo inferior es el sitio típico de aspiración en decúbito supino?',
      options: [
        { id: 'res-right-superior', label: 'Segmento superior (S6)' },
        { id: 'res-right-anterior', label: 'Segmento anterior (S3)' },
        { id: 'res-left-anterior-basal', label: 'Segmento basal anterior (S8)' },
        { id: 'res-right-medial', label: 'Segmento medial (S5)' },
      ],
      explanation: 'En decúbito supino el bronquio del segmento superior del lóbulo inferior (S6) queda en posición declive directa.',
    },
    {
      id: 'lcq-6',
      targetId: 'res-trachea',
      regionKey: 'vias',
      vignette: 'Durante una endoscopia se mide la bifurcación carinal a nivel del ángulo esternal de Louis (T4–T5).',
      question: '¿Qué estructura tubular reforzada por anillos cartilaginosos en «C» culmina en la carina?',
      options: [
        { id: 'res-trachea', label: 'Tráquea' },
        { id: 'res-right-bronchial-tree', label: 'Bronquio principal derecho' },
        { id: 'res-left-bronchial-tree', label: 'Bronquio principal izquierdo' },
        { id: 'res-right-posterior', label: 'Segmento posterior' },
      ],
      explanation: 'La tráquea se extiende desde el borde inferior del cricoides (C6) hasta la carina (T4–T5).',
    },
  ],
  divisionFilters: [
    { id: 'Vía aérea de conducción', label: 'Vías aéreas' },
    { id: 'Parénquima pulmonar', label: 'Segmentos' },
  ],
  attribution: {
    datasetLabel: 'BodyParts3D 4.3 (DBCLS)',
    licenseName: 'CC BY-SA 2.1 Japan',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en',
    repoUrl: 'https://github.com/organui/lungs-3d',
    note: '20 estructuras: tráquea, árboles bronquiales y 17 segmentos broncopulmonares. El segmento basal medial derecho (S7) no está separado en el dataset fuente.',
  },
};
