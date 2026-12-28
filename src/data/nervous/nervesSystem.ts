import { buildCompactSystem, type CompactStructureSpec } from '../systemBuilder';

type NerveRow = [meshId: string, es: string, la: string, region: 'craneales' | 'tronco' | 'superior' | 'inferior', subgroup: string, pearl: string, order: number];

const NERVE_ROWS: NerveRow[] = [
  // 12 Pares Craneales
  ['olfactory-nerves', 'I · Nervios olfatorios', 'Nn. olfactorii (CN I)', 'craneales', 'Pares craneales I–VI', 'Única vía sensitiva sin relevo talámico previo; su fractura etmoidal causa anosmia y rinorrea de LCR.', 1],
  ['optic-nerves', 'II · Nervios ópticos', 'Nn. optici (CN II)', 'craneales', 'Pares craneales I–VI', 'Mielinizados por oligodendrocitos del SNC; afectados en neuritis óptica (esclerosis múltiple) y papiledema.', 2],
  ['oculomotor-nerves', 'III · Nervios oculomotores', 'Nn. oculomotorii (CN III)', 'craneales', 'Pares craneales I–VI', 'Su parálisis causa ojo «hacia abajo y afuera», ptosis completa y midriasis (compresión por aneurisma de comunicante posterior).', 3],
  ['trochlear-nerves', 'IV · Nervios trocleares', 'Nn. trochleares (CN IV)', 'craneales', 'Pares craneales I–VI', 'Único par craneal que emerge dorsalmente del tronco encefálico; inerva el oblicuo superior (OS4).', 4],
  ['trigeminal-nerves', 'V · Nervios trigéminos (V1/V2/V3)', 'Nn. trigemini (CN V)', 'craneales', 'Pares craneales I–VI', 'Sensibilidad facial y masticación (V3). La neuralgia del trigémino genera dolor lancinante breve.', 5],
  ['abducens-nerves', 'VI · Nervios abducens', 'Nn. abducentes (CN VI)', 'craneales', 'Pares craneales I–VI', 'Trayecto largo junto al seno cavernoso; inerva el recto lateral (RL6). Su lesión impide abducir el ojo.', 6],
  ['facial-nerves', 'VII · Nervios faciales', 'Nn. faciales (CN VII)', 'craneales', 'Pares craneales VII–XII', 'Mímica facial, gusto 2/3 anteriores lengua, lagrimeo y estapedio. La parálisis de Bell afecta toda la hemicara.', 7],
  ['vestibulocochlear-nerves', 'VIII · Nervios vestibulococleares', 'Nn. vestibulocochleares (CN VIII)', 'craneales', 'Pares craneales VII–XII', 'Audición y equilibrio; un schwannoma en el CAI causa hipoacusia unilateral y acúfenos.', 8],
  ['glossopharyngeal-nerves', 'IX · Nervios glosofaríngeos', 'Nn. glossopharyngei (CN IX)', 'craneales', 'Pares craneales VII–XII', 'Aferente del reflejo nauseoso, gusto 1/3 posterior lingual y secretomotor de la parótida.', 9],
  ['vagus-nerves', 'X · Nervios vagos', 'Nn. vagi (CN X)', 'craneales', 'Pares craneales VII–XII', 'Principal eje parasimpático toracoabdominal; origina laríngeo recurrente y eferente del reflejo nauseoso.', 10],
  ['accessory-nerves', 'XI · Nervios accesorios', 'Nn. accessorii (CN XI)', 'craneales', 'Pares craneales VII–XII', 'Inerva ECM y trapecio; su lesión en biopsia del triángulo posterior impide elevar el hombro.', 11],
  ['hypoglossal-nerves', 'XII · Nervios hipoglosos', 'Nn. hypoglossi (CN XII)', 'craneales', 'Pares craneales VII–XII', 'Motor de la lengua: al protruirla se desvía hacia el lado lesionado («lame la lesión»).', 12],

  // Raíces, tronco y autónomo
  ['spinal-nerve-roots', 'Raíces y nervios espinales', 'Radices nervorum spinalium', 'tronco', 'Eje espinal y autónomo', '31 pares de nervios mixtos: 8 cervicales, 12 torácicos, 5 lumbares, 5 sacros y 1 coccígeo.', 4],
  ['cauda-equina', 'Cola de caballo', 'Cauda equina', 'tronco', 'Eje espinal y autónomo', 'Urgencia quirúrgica si se comprime (anestesia en silla de montar y retención urinaria).', 10],
  ['intercostal-nerves', 'Nervios intercostales (T1–T11)', 'Nn. intercostales', 'tronco', 'Eje espinal y autónomo', 'Corren en el surco subcostal (VAN: Vena, Arteria, Nervio). La toracocentesis se hace por el borde SUPERIOR de la costilla.', 6],
  ['sympathetic-trunks', 'Cadenas simpáticas paravertebrales', 'Trunci sympathici', 'tronco', 'Eje espinal y autónomo', 'Ganglios T1–L2 («lucha o huida»); el ganglio estrellado lesionado origina síndrome de Horner.', 5],
  ['iliohypogastric-ilio-inguinal-nerves', 'Nervios iliohipogástrico e ilioinguinal', 'Nn. iliohypogastricus et ilioinguinalis', 'tronco', 'Pared abdominal', 'Pueden atraparse durante una herniorrafia inguinal causando dolor urente inguinal.', 8],

  // Plexo braquial y miembro superior
  ['brachial-plexus', 'Plexo braquial (C5–T1)', 'Plexus brachialis', 'superior', 'Plexo y hombro', 'Tronco superior (Erb-Duchenne C5–C6) e inferior (Klumpke C8–T1).', 5],
  ['dorsal-scapular-nerves', 'Nervio escapular dorsal (C5)', 'N. dorsalis scapulae', 'superior', 'Plexo y hombro', 'Inerva romboides mayor/menor y elevador de la escápula.', 5],
  ['long-thoracic-nerves', 'Nervio torácico largo (C5–C7)', 'N. thoracicus longus', 'superior', 'Plexo y hombro', 'Inerva el serrato anterior; su lesión provoca «escápula alada».', 5],
  ['suprascapular-nerves', 'Nervio supraescapular (C5–C6)', 'N. suprascapularis', 'superior', 'Plexo y hombro', 'Inerva supraespinoso e infraespinoso (inicio de abducción y rotación externa).', 6],
  ['pectoral-nerves', 'Nervios pectorales medial y lateral', 'Nn. pectorales', 'superior', 'Plexo y hombro', 'Inervan pectorales mayor y menor.', 6],
  ['subscapular-nerves', 'Nervios subescapulares', 'Nn. subscapulares', 'superior', 'Plexo y hombro', 'Inervan subescapular y redondo mayor.', 6],
  ['thoracodorsal-nerves', 'Nervio toracodorsal (C6–C8)', 'N. thoracodorsalis', 'superior', 'Plexo y hombro', 'Inerva el dorsal ancho; vulnerable en vaciamiento ganglionar axilar.', 6],
  ['axillary-nerves', 'Nervio axilar (circunflejo, C5–C6)', 'N. axillaris', 'superior', 'Ramos terminales brazo', 'Rodea el cuello quirúrgico del húmero; inerva deltoides y redondo menor.', 7],
  ['musculocutaneous-nerves', 'Nervio musculocutáneo (C5–C7)', 'N. musculocutaneus', 'superior', 'Ramos terminales brazo', 'Perfora el coracobraquial e inerva bíceps y braquial (flexores del codo).', 7],
  ['radial-nerves', 'Nervio radial (C5–T1)', 'N. radialis', 'superior', 'Ramos terminales brazo', 'Corre por el surco radial humeral; su fractura de diáfisis causa «mano péndula» (incapacidad de extender muñeca).', 8],
  ['median-nerves', 'Nervio mediano (C6–T1)', 'N. medianus', 'superior', 'Ramos terminales brazo', 'Atraviesa el túnel carpiano; su compresión da parestesias en 1.º–3.º dedo y atrofia tenar.', 9],
  ['ulnar-nerves', 'Nervio cubital (C8–T1)', 'N. ulnaris', 'superior', 'Ramos terminales brazo', 'Pasa detrás del epicóndilo medial y por el canal de Guyon; su lesión distal causa «mano en garra» cubital.', 9],
  ['medial-cutaneous-nerves', 'Nervios cutáneos mediales de brazo/antebrazo', 'Nn. cutanei mediales', 'superior', 'Ramos sensitivos', 'Sensibilidad de la cara medial del miembro superior.', 8],

  // Plexo lumbosacro y miembro inferior
  ['femoral-nerves', 'Nervio femoral (L2–L4)', 'N. femoralis', 'inferior', 'Plexo lumbar', 'Inerva cuádriceps (extensión de rodilla, reflejo rotuliano) e iliopsoas.', 8],
  ['lateral-femoral-cutaneous-nerves', 'Nervio cutáneo femoral lateral (L2–L3)', 'N. cutaneus femoris lat.', 'inferior', 'Plexo lumbar', 'Su compresión bajo el ligamento inguinal produce meralgia parestésica.', 8],
  ['obturator-nerves', 'Nervio obturador (L2–L4)', 'N. obturatorius', 'inferior', 'Plexo lumbar', 'Inerva los músculos aductores del muslo y sensibilidad medial.', 8],
  ['genitofemoral-nerves', 'Nervio genitofemoral (L1–L2)', 'N. genitofemoralis', 'inferior', 'Plexo lumbar', 'Aferente y eferente del reflejo cremastérico.', 8],
  ['superior-gluteal-nerves', 'Nervio glúteo superior (L4–S1)', 'N. gluteus superior', 'inferior', 'Plexo sacro', 'Inerva glúteos medio y menor; su lesión provoca signo de Trendelenburg positivo.', 9],
  ['hip-rotator-nerves', 'Nervios de rotadores externos de cadera', 'Nn. musculorum rotatorum', 'inferior', 'Plexo sacro', 'Inervación de gemelos, obturador interno y cuadrado femoral.', 9],
  ['posterior-femoral-cutaneous-nerves', 'Nervio cutáneo femoral posterior', 'N. cutaneus femoris post.', 'inferior', 'Plexo sacro', 'Sensibilidad de la cara posterior del muslo.', 9],
  ['pudendal-nerves', 'Nervio pudendo (S2–S4)', 'N. pudendus', 'inferior', 'Plexo sacro', 'Principal nervio somático del periné y esfínteres externos (bloqueo obstétrico).', 10],
  ['sciatic-nerves', 'Nervio ciático (L4–S3)', 'N. ischiadicus', 'inferior', 'Plexo sacro', 'Nervio más grueso y largo del cuerpo; sale bajo el piriforme e inerva isquiotibiales.', 10],
  ['tibial-nerves', 'Nervio tibial (L4–S3)', 'N. tibialis', 'inferior', 'Ramos distales pierna', 'Inerva flexores plantares (tríceps sural) y planta del pie; pasa por el túnel del tarso.', 11],
  ['common-fibular-nerves', 'Nervio fibular común (peroneo, L4–S2)', 'N. fibularis communis', 'inferior', 'Ramos distales pierna', 'Rodea el cuello del peroné; su lesión provoca «pie caído» (marcha en estepaje).', 11],
];

const N_COL = {
  craneales: '#e0a93e',
  tronco: '#d49d3b',
  superior: '#c98e46',
  inferior: '#b87f35',
};

const specs: CompactStructureSpec[] = NERVE_ROWS.map(([meshId, es, la, regionKey, subgroup, pearl, order]) => ({
  meshId,
  fma: 'Z-Anatomy / FMA',
  es,
  la,
  regionKey,
  subgroup,
  typeLabel: regionKey === 'craneales' ? 'Par craneal' : 'Nervio periférico / plexo',
  laterality: 'bilateral',
  color: N_COL[regionKey],
  roughness: 0.42,
  desc: `${es} (${la}). Componente clave de ${subgroup.toLowerCase()} responsable de la conducción sensitiva, motora y/o autonómica.`,
  keyPoints: [pearl, `Agrupación: ${subgroup}`],
  pearl,
  animRole: 'nerve-root',
  animOrder: order,
}));

export const NERVES_SYSTEM = buildCompactSystem({
  id: 'nervios',
  macroSystemId: 'nervioso',
  prefix: 'ner',
  firestoreRegion: 'nervios',
  name: 'Nervios Periféricos y Pares Craneales',
  shortName: 'Nervios',
  tagline: 'Los 12 pares craneales, plexos y nervios mayores',
  description: '41 troncos nerviosos completos (Z-Anatomy + Dundee CAHID): pares craneales I–XII, cadena simpática, plexo braquial, radial, mediano, cubital, ciático, femoral y fibular.',
  accentHex: '#d49d3b',
  modelUrl: '/models/nerves.glb',
  canonicalSize: 4.1,
  animation: {
    id: 'neural-impulse',
    label: 'Impulso neural',
    activeLabel: 'Conducción periférica craneal→distal',
    tooltip: 'Muestra la propagación secuencial desde pares craneales hacia nervios de extremidades',
  },
  keyPointsTitle: 'Correlación Neurológica',
  regions: {
    craneales: { label: 'Pares Craneales (I–XII)', color: '#e0a93e', division: 'Craneal' },
    tronco: { label: 'Tronco y Autónomo', color: '#c99438', division: 'Axial' },
    superior: { label: 'Plexo Braquial y Brazo', color: '#c98e46', division: 'Extremidades' },
    inferior: { label: 'Plexo Lumbosacro y Pierna', color: '#a87030', division: 'Extremidades' },
  },
  specs,
  cameraPresets: [
    { id: 'anterior', label: 'Vista anterior completa', shortLabel: 'Anterior', position: [0, 0.15, 6.2], target: [0, 0, 0] },
    { id: 'posterior', label: 'Vista posterior (ciático)', shortLabel: 'Posterior', position: [0, 0.15, -6.2], target: [0, 0, 0] },
    { id: 'craneales', label: 'Pares craneales I–XII', shortLabel: 'Craneales', position: [0.4, 1.55, 1.9], target: [0, 1.55, 0] },
    { id: 'brazo', label: 'Plexo braquial / radial / mediano', shortLabel: 'Brazo', position: [1.1, 0.65, 2.3], target: [0.45, 0.5, 0] },
    { id: 'pierna', label: 'Ciático y fibular común', shortLabel: 'Pierna', position: [0.3, -0.85, -3.1], target: [0, -0.9, 0] },
  ],
  guidedTour: [
    { id: 'nv-1', title: 'Los 12 Pares Craneales', subtitle: 'Parada 1 de 5 · Base del cráneo', description: 'Desde el olfatorio (I) hasta el hipogloso (XII), controlan sentidos, oculomotilidad y funciones craneocervicales.', presetId: 'craneales', focusMeshId: 'trigeminal-nerves', highlightMeshIds: ['optic-nerves', 'oculomotor-nerves', 'trigeminal-nerves', 'facial-nerves', 'vagus-nerves'], studyTip: 'Activa «Impulso neural» para seguir la propagación a través del árbol completo.' },
    { id: 'nv-2', title: 'Plexo Braquial y Mano', subtitle: 'Parada 2 de 5 · Mediano, radial y cubital', description: 'Las ramas terminales del plexo braquial dominan el examen neurológico del miembro superior.', presetId: 'brazo', focusMeshId: 'median-nerves', highlightMeshIds: ['brachial-plexus', 'radial-nerves', 'median-nerves', 'ulnar-nerves'], studyTip: 'Radial = mano péndula · Mediano = túnel carpiano · Cubital = garra.' },
    { id: 'nv-3', title: 'Cadena Simpática e Intercostales', subtitle: 'Parada 3 de 5 · Tronco', description: 'El sistema nervioso autónomo simpático desciende flanqueando la columna.', presetId: 'anterior', focusMeshId: 'sympathetic-trunks', highlightMeshIds: ['sympathetic-trunks', 'intercostal-nerves', 'vagus-nerves'], studyTip: 'La punción pleural siempre se hace sobre el borde superior de la costilla.' },
    { id: 'nv-4', title: 'Nervio Ciático', subtitle: 'Parada 4 de 5 · Mayor tronco nervioso', description: 'Emerge bajo el piriforme e inerva el compartimento posterior del muslo.', presetId: 'pierna', focusMeshId: 'sciatic-nerves', highlightMeshIds: ['sciatic-nerves', 'tibial-nerves', 'common-fibular-nerves'], studyTip: 'Por seguridad, las inyecciones glúteas se aplican en el cuadrante superolateral.' },
    { id: 'nv-5', title: 'Fibular Común y Pie Caído', subtitle: 'Parada 5 de 5 · Cuello del peroné', description: 'Rodea superficialmente el cuello fibular donde se lesiona por trauma o yesos ajustados.', presetId: 'pierna', focusMeshId: 'common-fibular-nerves', highlightMeshIds: ['common-fibular-nerves'], studyTip: 'Produce marcha en estepaje por pérdida de dorsiflexión.' },
  ],
  clinicalQuestions: [
    { id: 'nvq-1', targetMeshId: 'radial-nerves', regionKey: 'superior', vignette: 'Fractura desplazada del tercio medio de la diáfisis humeral seguida de incapacidad para extender la muñeca («mano péndula»).', question: '¿Qué nervio corre por el surco espiral del húmero?', options: [{ meshId: 'radial-nerves', label: 'Nervio radial' }, { meshId: 'median-nerves', label: 'Nervio mediano' }, { meshId: 'ulnar-nerves', label: 'Nervio cubital' }, { meshId: 'axillary-nerves', label: 'Nervio axilar' }], explanation: 'El nervio radial rodea posteriormente la diáfisis humeral.' },
    { id: 'nvq-2', targetMeshId: 'facial-nerves', regionKey: 'craneales', vignette: 'Asimetría facial súbita con imposibilidad de cerrar el ojo y pérdida de arrugas frontales ipsilaterales.', question: '¿Qué par craneal está lesionado en la parálisis de Bell?', options: [{ meshId: 'facial-nerves', label: 'VII · Facial' }, { meshId: 'trigeminal-nerves', label: 'V · Trigémino' }, { meshId: 'hypoglossal-nerves', label: 'XII · Hipogloso' }, { meshId: 'oculomotor-nerves', label: 'III · Oculomotor' }], explanation: 'El nervio facial (VII) inerva toda la musculatura mímica ipsilateral.' },
    { id: 'nvq-3', targetMeshId: 'median-nerves', regionKey: 'superior', vignette: 'Parestesias nocturnas en pulgar, índice y dedo medio con signo de Phalen positivo.', question: '¿Qué nervio se comprime en el túnel carpiano?', options: [{ meshId: 'median-nerves', label: 'Nervio mediano' }, { meshId: 'ulnar-nerves', label: 'Nervio cubital' }, { meshId: 'radial-nerves', label: 'Nervio radial' }, { meshId: 'musculocutaneous-nerves', label: 'Musculocutáneo' }], explanation: 'El mediano pasa bajo el retináculo flexor en el túnel carpiano.' },
    { id: 'nvq-4', targetMeshId: 'common-fibular-nerves', regionKey: 'inferior', vignette: 'Paciente que tras cruzar mucho tiempo las piernas o usar un yeso ajustado presenta marcha en estepaje.', question: '¿Qué nervio se comprime superficialmente en el cuello del peroné?', options: [{ meshId: 'common-fibular-nerves', label: 'Fibular común' }, { meshId: 'tibial-nerves', label: 'Tibial' }, { meshId: 'femoral-nerves', label: 'Femoral' }, { meshId: 'obturator-nerves', label: 'Obturador' }], explanation: 'El fibular común inerva los dorsiflexores y eversores del pie.' },
    { id: 'nvq-5', targetMeshId: 'long-thoracic-nerves', regionKey: 'superior', vignette: 'Tras disección ganglionar axilar aparece «escápula alada» al empujar una pared.', question: '¿Qué nervio inerva el músculo serrato anterior?', options: [{ meshId: 'long-thoracic-nerves', label: 'Torácico largo (C5–C7)' }, { meshId: 'thoracodorsal-nerves', label: 'Toracodorsal' }, { meshId: 'accessory-nerves', label: 'Accesorio (XI)' }, { meshId: 'axillary-nerves', label: 'Axilar' }], explanation: 'El nervio torácico largo (de Bell) mantiene la escápula aplicada contra la pared torácica.' },
    { id: 'nvq-6', targetMeshId: 'oculomotor-nerves', regionKey: 'craneales', vignette: 'Cefalea intensa con ptosis derecha, pupila dilatada no reactiva y ojo desviado «abajo y afuera».', question: '¿Qué par craneal puede estar comprimido por un aneurisma de la arteria comunicante posterior?', options: [{ meshId: 'oculomotor-nerves', label: 'III · Oculomotor' }, { meshId: 'abducens-nerves', label: 'VI · Abducens' }, { meshId: 'trochlear-nerves', label: 'IV · Troclear' }, { meshId: 'optic-nerves', label: 'II · Óptico' }], explanation: 'Las fibras parasimpáticas pupilares corren en la superficie del par III.' },
  ],
  divisionFilters: [
    { id: 'Craneal', label: 'Pares I–XII' },
    { id: 'Extremidades', label: 'Plexos/Ramos' },
    { id: 'Axial', label: 'Tronco' },
  ],
  attribution: {
    datasetLabel: 'Z-Anatomy + Univ. Dundee CAHID + BodyParts3D',
    licenseName: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    repoUrl: 'https://github.com/organui/organui',
    note: '41 grupos de nervios craneales (I–XII), autonómicos y periféricos.',
  },
});
