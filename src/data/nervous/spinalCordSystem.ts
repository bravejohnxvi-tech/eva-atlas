import { buildCompactSystem, type CompactStructureSpec } from '../systemBuilder';

const CERVICAL_FMA = [
  'FMA12519', 'FMA12520', 'FMA12521', 'FMA12522', 'FMA12523', 'FMA12524', 'FMA12525',
];
const THORACIC_FMA = [
  'FMA9165', 'FMA9187', 'FMA9209', 'FMA9248', 'FMA9922', 'FMA9945',
  'FMA9968', 'FMA9991', 'FMA10014', 'FMA10037', 'FMA10059', 'FMA10081',
];
const LUMBAR_FMA = ['FMA13072', 'FMA13073', 'FMA13074', 'FMA13075', 'FMA13076'];
const NERVE_SPEC: [string, string, string, string, number][] = [
  ['nerve-c1', 'FMA6442', 'Nervio cervical C1 (suboccipital)', 'N. cervicalis I', 1],
  ['nerve-c2', 'FMA7003', 'Nervio cervical C2', 'N. cervicalis II', 2],
  ['nerve-c3', 'FMA7005', 'Nervio cervical C3', 'N. cervicalis III', 3],
  ['nerve-c4', 'FMA7007', 'Nervio cervical C4', 'N. cervicalis IV', 4],
  ['nerve-c5', 'FMA24105', 'Nervio cervical C5', 'N. cervicalis V', 5],
  ['nerve-c6', 'FMA7011', 'Nervio cervical C6', 'N. cervicalis VI', 6],
  ['nerve-c7', 'FMA7013', 'Nervio cervical C7', 'N. cervicalis VII', 7],
  ['nerve-c8', 'FMA7015', 'Nervio cervical C8', 'N. cervicalis VIII', 8],
  ['nerve-t1', 'FMA7023', 'Nervio torácico T1', 'N. thoracicus I', 9],
  ['nerve-t2', 'FMA7025', 'Nervio torácico T2', 'N. thoracicus II', 10],
];

const DISC_SPEC: [string, string, string][] = [
  ['disc-c2-c3', 'FMA25058', 'C2–C3'], ['disc-c3-c4', 'FMA13896', 'C3–C4'],
  ['disc-c4-c5', 'FMA13897', 'C4–C5'], ['disc-c5-c6', 'FMA13898', 'C5–C6'],
  ['disc-c6-c7', 'FMA13899', 'C6–C7'], ['disc-c7-t1', 'FMA13900', 'C7–T1'],
  ['disc-t1-t2', 'FMA10458', 'T1–T2'], ['disc-t2-t3', 'FMA13495', 'T2–T3'],
  ['disc-t3-t4', 'FMA13500', 'T3–T4'], ['disc-t4-t5', 'FMA13501', 'T4–T5'],
  ['disc-t5-t6', 'FMA13502', 'T5–T6'], ['disc-t6-t7', 'FMA13503', 'T6–T7'],
  ['disc-t7-t8', 'FMA13504', 'T7–T8'], ['disc-t8-t9', 'FMA13505', 'T8–T9'],
  ['disc-t9-t10', 'FMA13506', 'T9–T10'], ['disc-t10-t11', 'FMA13507', 'T10–T11'],
  ['disc-t11-t12', 'FMA13508', 'T11–T12'], ['disc-t12-l1', 'FMA13509', 'T12–L1'],
  ['disc-l1-l2', 'FMA16033', 'L1–L2'], ['disc-l2-l3', 'FMA16034', 'L2–L3'],
  ['disc-l3-l4', 'FMA16035', 'L3–L4'], ['disc-l4-l5', 'FMA16036', 'L4–L5'],
  ['disc-l5-s1', 'FMA16037', 'L5–S1'],
];

const specs: CompactStructureSpec[] = [
  {
    meshId: 'medulla-oblongata', fma: 'FMA62004', es: 'Bulbo raquídeo (médula oblongada)', la: 'Medulla oblongata',
    regionKey: 'medula', subgroup: 'Eje neural central', typeLabel: 'Tronco encefálico',
    color: '#d89e6c', roughness: 0.48, animRole: 'cord', animOrder: 0,
    desc: 'Continuación rostral de la médula espinal a través del foramen magno; alberga centros cardiorrespiratorios vitales y núcleos de los pares craneales IX–XII.',
    keyPoints: ['Decusación de las pirámides (tracto corticoespinal)', 'Centros respiratorio y vasomotor', 'Oliva inferior y lemnisco medial'],
    pearl: 'La decusación piramidal explica por qué una lesión hemisférica derecha provoca hemiplejía izquierda.',
    relatedMeshIds: ['spinal-cord', 'vertebral-arteries', 'vertebra-c1'],
  },
  {
    meshId: 'spinal-cord', fma: 'FMA242005', es: 'Médula espinal', la: 'Medulla spinalis',
    regionKey: 'medula', subgroup: 'Eje neural central', typeLabel: 'Sistema nervioso central',
    color: '#f1c65b', roughness: 0.42, animRole: 'cord', animOrder: 1,
    desc: 'Cordón cilíndrico de sustancia gris (astas anteriores motoras y posteriores sensitivas) y blanca periférica. Se extiende desde el foramen magno hasta el cono medular (L1–L2 en adultos).',
    keyPoints: ['Engrosamiento cervical (C4–T1) para miembro superior', 'Engrosamiento lumbosacro (L2–S3) para miembro inferior', 'Cono medular finaliza en L1–L2'],
    pearl: 'La punción lumbar se realiza con seguridad en L3–L4 o L4–L5 (línea bicrestílea de Tuffier), por debajo del cono medular.',
    relatedMeshIds: ['medulla-oblongata', 'cauda-equina', 'brachial-plexus'],
  },
  {
    meshId: 'cauda-equina', fma: 'FMA52590', es: 'Cola de caballo (cauda equina)', la: 'Cauda equina',
    regionKey: 'nervios', subgroup: 'Raíces y plexos', typeLabel: 'Raíces nerviosas',
    color: '#e5b84f', roughness: 0.44, animRole: 'nerve-root', animOrder: 12,
    desc: 'Haz de raíces nerviosas lumbares, sacras y coccígeas (L2–Co1) que descienden dentro del saco dural tras el fin del cono medular para salir por sus forámenes correspondientes.',
    keyPoints: ['Flotan en el LCR de la cisterna lumbar', 'Inervan miembros inferiores, periné y esfínteres', 'Acompañan al filum terminale'],
    pearl: 'El síndrome de cola de caballo (anestesia en silla de montar, retención urinaria e incontinencia) por hernia discal masiva L4–L5 o L5–S1 es una urgencia neuroquirúrgica.',
    relatedMeshIds: ['spinal-cord', 'disc-l4-l5', 'disc-l5-s1', 'sacrum'],
  },
  {
    meshId: 'brachial-plexus', fma: 'FMA65364', es: 'Plexo braquial', la: 'Plexus brachialis',
    regionKey: 'nervios', subgroup: 'Raíces y plexos', typeLabel: 'Plexo nervioso',
    color: '#e0a93e', roughness: 0.44, animRole: 'nerve-root', animOrder: 11,
    desc: 'Red nerviosa formada por los ramos anteriores de C5–T1 que atraviesa el triángulo interescalénico para originar los nervios del miembro superior.',
    keyPoints: ['Raíces C5–T1 → 3 Troncos → Divisiones → 3 Fascículos', 'Ramos terminales: musculocutáneo, axilar, radial, mediano y cubital', 'Acompaña a la arteria subclavia/axilar'],
    pearl: 'La lesión del tronco superior (C5–C6) produce parálisis de Erb-Duchenne («mano de propina de mesero»); la del tronco inferior (C8–T1), parálisis de Klumpke.',
    relatedMeshIds: ['nerve-c5', 'nerve-c6', 'nerve-c7', 'nerve-c8', 'nerve-t1'],
  },
  ...NERVE_SPEC.map(([meshId, fma, es, la, order]): CompactStructureSpec => ({
    meshId, fma, es, la, regionKey: 'nervios', subgroup: 'Nervios espinales C1–T2',
    typeLabel: 'Nervio raquídeo', color: '#e9bd52', roughness: 0.44,
    animRole: 'nerve-root', animOrder: order,
    desc: `${es}: emerge por el foramen intervertebral correspondiente llevando fibras motoras (raíz anterior) y sensitivas (raíz posterior con ganglio espinal).`,
    keyPoints: [
      order <= 7 ? `Sale por encima de la vértebra C${order}` : order === 8 ? 'C8 sale entre C7 y T1' : `Sale por debajo de la vértebra T${order - 8}`,
      order === 4 ? 'C3–C5 forman el nervio frénico (diafragma)' : order >= 5 && order <= 9 ? 'Contribuye al plexo braquial' : 'Inervación segmentaria metamérica',
    ],
    pearl: order === 4 ? '«C3, 4 y 5 mantienen el diafragma vivo»: lesiones altas paralizan la respiración.' :
      order === 6 ? 'La radiculopatía C6 causa dolor hacia el pulgar y debilidad del bíceps (reflejo bicipital).' :
      order === 7 ? 'La radiculopatía C7 compromete el tríceps y el dedo medio (reflejo tricipital).' :
      'Los nervios C1–C7 emergen por encima de su vértebra; desde T1 en adelante emergen por debajo.',
    relatedMeshIds: ['spinal-cord', order >= 5 ? 'brachial-plexus' : 'medulla-oblongata'],
  })),
  {
    meshId: 'vertebral-arteries', fma: 'FMA76261', es: 'Arterias vertebrales', la: 'Aa. vertebrales',
    regionKey: 'vascular', subgroup: 'Irrigación medular y tronco', typeLabel: 'Arteria vertebral',
    color: '#c24844', roughness: 0.38, animRole: 'artery', animOrder: 1,
    desc: 'Ascienden por los forámenes transversos de C6 a C1, perforan la membrana atlantooccipital posterior y forman la arteria basilar.',
    keyPoints: ['Irrigan tronco, cerebelo y médula cervical', 'Ramas espinales anterior y posterior', 'Forámenes transversos C6–C1'],
    pearl: 'La oclusión de la arteria espinal anterior provoca infarto ventral de médula con parálisis y pérdida termoalgésica preservando la propiocepción.',
    relatedMeshIds: ['medulla-oblongata', 'spinal-cord', 'vertebra-c1'],
  },
  ...CERVICAL_FMA.map((fma, i): CompactStructureSpec => ({
    meshId: `vertebra-c${i + 1}`, fma,
    es: i === 0 ? 'Vértebra C1 (Atlas)' : i === 1 ? 'Vértebra C2 (Axis)' : `Vértebra cervical C${i + 1}`,
    la: i === 0 ? 'Atlas (C1)' : i === 1 ? 'Axis (C2)' : `Vertebra cervicalis ${i + 1}`,
    regionKey: 'vertebras', subgroup: 'Columna cervical (C1–C7)', typeLabel: 'Vértebra cervical',
    color: '#dfd3be', roughness: 0.56,
    desc: i === 0 ? 'Anillo óseo sin cuerpo ni apófisis espinosa que sostiene los cóndilos occipitales (flexoextensión «sí»).' :
      i === 1 ? 'Posee la apófisis odontoides (diente) alrededor de la cual rota el atlas (rotación «no»).':
      `Vértebra cervical C${i + 1} con foramen transverso para los vasos vertebrales y protección del ensanchamiento cervical medular.`,
    keyPoints: ['Foramen transverso bilateral', i === 6 ? 'Apófisis espinosa prominente palpable (C7)' : 'Cuerpo pequeño y canal vertebral amplio'],
    pearl: i === 0 ? 'La fractura por compresión axial del atlas se denomina fractura de Jefferson.' :
      i === 1 ? 'La fractura del ahorcado afecta los pedículos de C2; las fracturas odontoides comprometen la estabilidad atlantoaxoidea.' :
      'Las vértebras cervicales protegen las raíces C1–C8 y las arterias vertebrales.',
  })),
  ...THORACIC_FMA.map((fma, i): CompactStructureSpec => ({
    meshId: `vertebra-t${i + 1}`, fma, es: `Vértebra torácica T${i + 1}`, la: `Vertebra thoracica ${i + 1}`,
    regionKey: 'vertebras', subgroup: 'Columna torácica (T1–T12)', typeLabel: 'Vértebra torácica',
    color: '#d8cbb4', roughness: 0.56,
    desc: `Vértebra torácica T${i + 1} con carillas articulares costales y apófisis espinosa inclinada hacia abajo que protege el segmento medular torácico.`,
    keyPoints: ['Carillas costales para articulación con las costillas', 'Canal vertebral estrecho y circular', i === 11 ? 'Vértebra de transición hacia lordosis lumbar' : 'Apófisis espinosas imbricadas'],
    pearl: 'Por la estrechez del canal torácico, las metástasis o fracturas vertebrales aquí provocan compresión medular con rapidez.',
  })),
  ...LUMBAR_FMA.map((fma, i): CompactStructureSpec => ({
    meshId: `vertebra-l${i + 1}`, fma, es: `Vértebra lumbar L${i + 1}`, la: `Vertebra lumbalis ${i + 1}`,
    regionKey: 'vertebras', subgroup: 'Columna lumbar (L1–L5) y sacro', typeLabel: 'Vértebra lumbar',
    color: '#d3c5ad', roughness: 0.56,
    desc: `Vértebra lumbar L${i + 1} de cuerpo voluminoso diseñado para soportar la carga axial del tronco.`,
    keyPoints: [i === 0 ? 'L1–L2 marca el final habitual del cono medular' : i === 3 ? 'Referencia anatómica para punción lumbar (L3–L4 / L4–L5)' : 'Cuerpo reniforme robusto', 'Sin forámenes transversos ni carillas costales'],
    pearl: i >= 3 ? 'Las hernias discales L4–L5 y L5–S1 concentran más del 90 % de las lumbociatalgias mecánicas.' : 'Los ligamentos amarillos gruesos protegen el saco dural posterior.',
  })),
  {
    meshId: 'sacrum', fma: 'FMA16202', es: 'Sacro', la: 'Os sacrum',
    regionKey: 'vertebras', subgroup: 'Columna lumbar (L1–L5) y sacro', typeLabel: 'Hueso pélvico / axial',
    color: '#cbbba2', roughness: 0.56,
    desc: 'Hueso triangular formado por la fusión de S1–S5; aloja el conducto sacro con la porción terminal de la cola de caballo y raíces sacras.',
    keyPoints: ['Forámenes sacros anteriores y posteriores', 'Hiato sacro para bloqueo epidural caudal', 'Promontorio sacro'],
    pearl: 'El hiato sacro es la vía de acceso para la anestesia caudal pediátrica y obstétrica.',
  },
  ...DISC_SPEC.map(([meshId, fma, level]): CompactStructureSpec => ({
    meshId, fma, es: `Disco intervertebral ${level}`, la: `Discus intervertebralis ${level}`,
    regionKey: 'discos', subgroup: `Discos ${level.startsWith('C') ? 'cervicales' : level.startsWith('T') ? 'torácicos' : 'lumbares'}`,
    typeLabel: 'Disco fibrocartilaginoso', color: '#7892a8', roughness: 0.45,
    desc: `Fibrocartílago intervertebral entre ${level} compuesto por un anillo fibroso periférico y un núcleo pulposo central gelatinoso.`,
    keyPoints: ['Amortigua cargas axiales', 'Núcleo pulposo rico en proteoglicanos', 'Avascular (nutrición por difusión)'],
    pearl: level === 'L4–L5' || level === 'L5–S1' ? 'Es uno de los discos con mayor incidencia de protrusión/hernia posterolateral que comprime la raíz descendente.' :
      level === 'C5–C6' || level === 'C6–C7' ? 'Nivel clásico de cervicobraquialgia por compresión radicular cervical.' :
      'Su deshidratación con la edad reduce la altura vertebral y favorece la estenosis foraminal.',
  })),
];

export const SPINAL_CORD_SYSTEM = buildCompactSystem({
  id: 'medula',
  macroSystemId: 'nervioso',
  prefix: 'med',
  firestoreRegion: 'medula',
  name: 'Médula Espinal y Columna',
  shortName: 'Médula',
  tagline: 'Cono medular, raíces, plexo braquial y discos',
  description: '63 estructuras del eje vertebromedular: bulbo, médula espinal, raíces C1–T2, plexo braquial, cola de caballo, 24 vértebras, sacro y 23 discos.',
  accentHex: '#b8862d',
  modelUrl: '/models/spinal-cord.glb',
  canonicalSize: 4.1,
  animation: {
    id: 'neural-impulse',
    label: 'Impulso neural',
    activeLabel: 'Conducción C1→S5 activa',
    tooltip: 'Visualiza el descenso del potencial de acción por médula y raíces',
  },
  keyPointsTitle: 'Claves Neuroanatómicas',
  relatedTitle: 'Estructuras Relacionadas',
  regions: {
    medula: { label: 'Eje Medular', color: '#d49d3b', division: 'SNC' },
    nervios: { label: 'Raíces y Plexos', color: '#c9a240', division: 'SNP' },
    vascular: { label: 'Arterias Vertebrales', color: '#c24844', division: 'Irrigación' },
    vertebras: { label: 'Vértebras y Sacro', color: '#b5a389', division: 'Estuche óseo' },
    discos: { label: 'Discos Intervertebrales', color: '#6b879e', division: 'Estuche óseo' },
  },
  specs,
  cameraPresets: [
    { id: 'lateral-izq', label: 'Lateral izquierda (raíces)', shortLabel: 'Lateral', position: [-5.4, 0.2, 0.6], target: [0, 0, 0] },
    { id: 'anterior', label: 'Vista anterior', shortLabel: 'Anterior', position: [0, 0.2, 5.6], target: [0, 0, 0] },
    { id: 'posterior', label: 'Vista posterior', shortLabel: 'Posterior', position: [0, 0.2, -5.6], target: [0, 0, 0] },
    { id: 'cervical', label: 'Plexo braquial y C1–C7', shortLabel: 'Cervical', position: [-1.8, 1.4, 1.8], target: [0, 1.25, 0] },
    { id: 'lumbar', label: 'Cono medular y cola de caballo', shortLabel: 'Lumbar', position: [-1.6, -1.0, 2.0], target: [0, -1.1, 0] },
  ],
  guidedTour: [
    { id: 'sc-1', title: 'Médula en su Canal', subtitle: 'Parada 1 de 5 · Protección ósea', description: 'La médula desciende protegida por los cuerpos vertebrales, pedículos y láminas.', presetId: 'lateral-izq', focusMeshId: 'spinal-cord', highlightMeshIds: ['medulla-oblongata', 'spinal-cord'], studyTip: 'Activa Rayos X para ver el cordón completo a través de los cuerpos vertebrales.' },
    { id: 'sc-2', title: 'Plexo Braquial (C5–T1)', subtitle: 'Parada 2 de 5 · Miembro superior', description: 'Las raíces cervicales bajas convergen formando el plexo braquial hacia la axila.', presetId: 'cervical', focusMeshId: 'brachial-plexus', highlightMeshIds: ['nerve-c5', 'nerve-c6', 'nerve-c7', 'nerve-c8', 'nerve-t1', 'brachial-plexus'], studyTip: 'Pulsa «Impulso neural» para ver la señal descender por las raíces.' },
    { id: 'sc-3', title: 'Cono Medular y Cola de Caballo', subtitle: 'Parada 3 de 5 · Zona de punción', description: 'A partir de L1–L2 el canal solo contiene raíces libres bañadas en LCR.', presetId: 'lumbar', focusMeshId: 'cauda-equina', highlightMeshIds: ['spinal-cord', 'cauda-equina', 'vertebra-l4'], studyTip: 'La punción lumbar en L3–L4 o L4–L5 evita dañar el parénquima medular.' },
    { id: 'sc-4', title: 'Arterias Vertebrales', subtitle: 'Parada 4 de 5 · Circulación posterior', description: 'Ascienden por los forámenes transversos cervicales hacia el bulbo y la basilar.', presetId: 'cervical', focusMeshId: 'vertebral-arteries', highlightMeshIds: ['vertebral-arteries', 'vertebra-c1', 'vertebra-c2'], studyTip: 'Su disección puede desencadenar un infarto bulbar lateral.' },
    { id: 'sc-5', title: 'Discos Lumbares Bajos', subtitle: 'Parada 5 de 5 · Patología discal', description: 'Los discos L4–L5 y L5–S1 soportan las mayores cargas biomecánicas del eje axial.', presetId: 'lumbar', focusMeshId: 'disc-l4-l5', highlightMeshIds: ['disc-l4-l5', 'disc-l5-s1', 'vertebra-l5', 'sacrum'], studyTip: 'Observa su relación directa con el origen de la cola de caballo.' },
  ],
  clinicalQuestions: [
    {
      id: 'mcq-sc-1', targetMeshId: 'cauda-equina', regionKey: 'nervios',
      vignette: 'Varón de 42 años con lumbalgia súbita, anestesia en silla de montar y retención urinaria aguda tras levantar peso.',
      question: '¿Qué estructura está comprimida por una hernia discal masiva L4–L5?',
      options: [{ meshId: 'cauda-equina', label: 'Cola de caballo' }, { meshId: 'brachial-plexus', label: 'Plexo braquial' }, { meshId: 'medulla-oblongata', label: 'Bulbo raquídeo' }, { meshId: 'vertebral-arteries', label: 'Arterias vertebrales' }],
      explanation: 'El síndrome de cola de caballo compromete las raíces lumbosacras y requiere descompresión quirúrgica urgente.',
    },
    {
      id: 'mcq-sc-2', targetMeshId: 'nerve-c4', regionKey: 'nervios',
      vignette: 'Traumatismo cervical en accidente automovilístico con parálisis del diafragma.',
      question: '¿Qué raíz cervical constituye el componente central del nervio frénico (C3–C5)?',
      options: [{ meshId: 'nerve-c4', label: 'Raíz C4' }, { meshId: 'nerve-c8', label: 'Raíz C8' }, { meshId: 'nerve-t2', label: 'Raíz T2' }, { meshId: 'nerve-c1', label: 'Raíz C1' }],
      explanation: 'C3, C4 y C5 forman el nervio frénico, motor principal del diafragma.',
    },
    {
      id: 'mcq-sc-3', targetMeshId: 'brachial-plexus', regionKey: 'nervios',
      vignette: 'Distocia de hombro en un recién nacido; el brazo queda aducido, rotado internamente y con muñeca flexionada (Erb-Duchenne).',
      question: '¿Qué red nerviosa sufrió tracción superior (C5–C6)?',
      options: [{ meshId: 'brachial-plexus', label: 'Plexo braquial' }, { meshId: 'cauda-equina', label: 'Cola de caballo' }, { meshId: 'nerve-t2', label: 'Nervio T2' }, { meshId: 'medulla-oblongata', label: 'Bulbo raquídeo' }],
      explanation: 'La parálisis de Erb-Duchenne se debe a lesión del tronco superior del plexo braquial (C5–C6).',
    },
    {
      id: 'mcq-sc-4', targetMeshId: 'vertebra-l4', regionKey: 'vertebras',
      vignette: 'Antes de realizar una punción lumbar diagnóstica se palpan ambas crestas ilíacas (línea de Tuffier).',
      question: '¿A qué nivel vertebral corresponde dicha línea de referencia segura?',
      options: [{ meshId: 'vertebra-l4', label: 'Vértebra L4 (espacio L3–L4 / L4–L5)' }, { meshId: 'vertebra-t10', label: 'Vértebra T10' }, { meshId: 'vertebra-c7', label: 'Vértebra C7' }, { meshId: 'vertebra-t4', label: 'Vértebra T4' }],
      explanation: 'La línea bicrestílea señala L4, muy por debajo del cono medular (L1–L2).',
    },
    {
      id: 'mcq-sc-5', targetMeshId: 'disc-l5-s1', regionKey: 'discos',
      vignette: 'Paciente con ciática irradiada a cara posterior de pierna y abolición del reflejo aquíleo.',
      question: '¿Qué disco suele herniarse para comprimir la raíz S1?',
      options: [{ meshId: 'disc-l5-s1', label: 'Disco L5–S1' }, { meshId: 'disc-c5-c6', label: 'Disco C5–C6' }, { meshId: 'disc-t6-t7', label: 'Disco T6–T7' }, { meshId: 'disc-c2-c3', label: 'Disco C2–C3' }],
      explanation: 'Las hernias posterolaterales L5–S1 comprimen habitualmente la raíz S1.',
    },
  ],
  divisionFilters: [
    { id: 'SNC', label: 'Médula' },
    { id: 'SNP', label: 'Raíces' },
    { id: 'Estuche óseo', label: 'Columna' },
  ],
  attribution: {
    datasetLabel: 'BodyParts3D 4.3 (DBCLS)',
    licenseName: 'CC BY-SA 2.1 Japan',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en',
    repoUrl: 'https://github.com/organui/spinal-cord-3d',
    note: '63 estructuras del eje vertebromedular, raíces C1–T2, plexo braquial, cola de caballo y discos.',
  },
});
