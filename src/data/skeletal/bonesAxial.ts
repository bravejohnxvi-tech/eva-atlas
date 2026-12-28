import type { BoneRecord, Laterality } from './types';

function sideLabel(lat: Laterality): string {
  if (lat === 'derecho') return 'derecho';
  if (lat === 'izquierdo') return 'izquierdo';
  return '';
}

function sideFem(lat: Laterality): string {
  if (lat === 'derecho') return 'derecha';
  if (lat === 'izquierdo') return 'izquierda';
  return '';
}

function sideLatin(lat: Laterality): string {
  if (lat === 'derecho') return 'dexter';
  if (lat === 'izquierdo') return 'sinister';
  return '';
}

const SKULL_AND_HYOID: BoneRecord[] = [
  {
    id: 'frontal-bone',
    fma: 'FMA52734',
    spanishName: 'Hueso frontal',
    latinName: 'Os frontale',
    synonyms: ['frontal', 'hueso coronal'],
    region: 'craneo',
    subgroup: 'Neurocráneo',
    division: 'axial',
    boneType: 'plano',
    laterality: 'impar',
    description:
      'Hueso plano, impar y simétrico que forma la frente, el techo de las órbitas y la mayor parte de la fosa craneal anterior. Contiene los senos frontales neumáticos.',
    landmarks: [
      'Glabela y arcos superciliares',
      'Escotadura o agujero supraorbitario (vasos y nervio supraorbitarios)',
      'Borde supraorbitario y apófisis cigomática',
      'Cresta frontal interna y surco del seno sagital superior',
      'Porciones orbitarias y escotadura etmoidal',
    ],
    articulations: [
      'right-parietal-bone',
      'left-parietal-bone',
      'sphenoid-bone',
      'ethmoid-bone',
      'right-nasal-bone',
      'left-nasal-bone',
      'right-maxilla',
      'left-maxilla',
      'right-zygomatic-bone',
      'left-zygomatic-bone',
      'right-lacrimal-bone',
      'left-lacrimal-bone',
    ],
    muscleAttachments: ['Vientre frontal del occipitofrontal', 'Corrugador superciliar', 'Orbicular del ojo', 'Temporal (línea temporal)'],
    clinicalPearl:
      'La fractura del techo orbitario puede lesionar el seno frontal y producir rinorrea de LCR o fístula carótido-cavernosa; la sinusitis frontal suele referirse como cefalea supraorbitaria.',
  },
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-parietal-bone`,
      fma: side === 'right' ? 'FMA52788' : 'FMA52789',
      spanishName: `Hueso parietal ${sideLabel(lat)}`,
      latinName: `Os parietale (${sideLatin(lat)})`,
      synonyms: ['parietal'],
      region: 'craneo',
      subgroup: 'Neurocráneo',
      division: 'axial',
      boneType: 'plano',
      laterality: lat,
      pairId: `${opp}-parietal-bone`,
      description:
        'Hueso plano, par y cuadrangular que conforma las paredes superolaterales y la mayor parte de la bóveda craneal (calvaria).',
      landmarks: [
        'Líneas temporales superior e inferior',
        'Eminencia parietal',
        'Agujero parietal (vena emisaria de Santorini)',
        'Surcos vasculares en «hoja de higuera» (arteria meníngea media)',
        'Fosas granulares (granulaciones aracnoideas de Pacchioni)',
      ],
      articulations: [
        'frontal-bone',
        'occipital-bone',
        `${side}-temporal-bone`,
        'sphenoid-bone',
        `${opp}-parietal-bone`,
      ],
      muscleAttachments: ['Músculo temporal (fascia y fibras en líneas temporales)'],
      clinicalPearl:
        'El ángulo anteroinferior (esfenoidal) forma parte del pterión. Un traumatismo en el pterión puede lacerar la rama anterior de la arteria meníngea media y generar un hematoma epidural agudo.',
    };
  }),
  {
    id: 'occipital-bone',
    fma: 'FMA52735',
    spanishName: 'Hueso occipital',
    latinName: 'Os occipitale',
    synonyms: ['occipital'],
    region: 'craneo',
    subgroup: 'Neurocráneo',
    division: 'axial',
    boneType: 'plano',
    laterality: 'impar',
    description:
      'Hueso plano e impar de la región posteroinferior del cráneo. Alberga la fosa craneal posterior, los lóbulos occipitales y el cerebelo, y comunica la cavidad craneal con el conducto vertebral.',
    landmarks: [
      'Foramen magno (médula oblongada, arterias vertebrales, nervio accesorio XI)',
      'Cóndilos occipitales (articulación atlantooccipital)',
      'Protuberancia occipital externa (inión) y líneas nucales',
      'Conducto del nervio hipogloso (XII)',
      'Clivus y protuberancia occipital interna',
    ],
    articulations: [
      'right-parietal-bone',
      'left-parietal-bone',
      'right-temporal-bone',
      'left-temporal-bone',
      'sphenoid-bone',
      'atlas-c1',
    ],
    muscleAttachments: ['Trapecio', 'Esternocleidomastoideo', 'Esplenio de la cabeza', 'Semiespinoso de la cabeza', 'Rectos posteriores de la cabeza'],
    clinicalPearl:
      'Los cóndilos occipitales permiten la flexoextensión del gesto de «sí» sobre el atlas. El descenso de las amígdalas cerebelosas a través del foramen magno define la malformación de Chiari y las herniaciones mortales por hipertensión intracraneal.',
  },
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-temporal-bone`,
      fma: side === 'right' ? 'FMA52738' : 'FMA52739',
      spanishName: `Hueso temporal ${sideLabel(lat)}`,
      latinName: `Os temporale (${sideLatin(lat)})`,
      synonyms: ['temporal', 'peñasco'],
      region: 'craneo',
      subgroup: 'Neurocráneo',
      division: 'axial',
      boneType: 'irregular',
      laterality: lat,
      pairId: `${opp}-temporal-bone`,
      description:
        'Hueso irregular y par ubicado en la base lateral del cráneo. Presenta porciones escamosa, petrosa (peñasco), timpánica y estiloidea, y protege los órganos de la audición y el equilibrio.',
      landmarks: [
        'Conducto auditivo externo e interno (pares VII y VIII)',
        'Apófisis mastoides (celdillas mastoideas)',
        'Apófisis estiloides y agujero estilomastoideo (salida del VII par)',
        'Fosa mandibular y tubérculo articular (ATM)',
        'Apófisis cigomática y conducto carotídeo',
      ],
      articulations: [
        `${side}-parietal-bone`,
        'occipital-bone',
        'sphenoid-bone',
        `${side}-zygomatic-bone`,
        'mandible',
      ],
      muscleAttachments: ['Temporal', 'Esternocleidomastoideo', 'Digástrico (vientre posterior)', 'Estilogloso', 'Estilofaríngeo', 'Masetero'],
      clinicalPearl:
        'Las fracturas de la porción petrosa pueden ocasionar hemotímpano, signo de Battle (equimosis mastoidea), otorraquia de LCR y parálisis facial periférica por lesión del nervio facial (VII).',
    };
  }),
  {
    id: 'sphenoid-bone',
    fma: 'FMA52736',
    spanishName: 'Hueso esfenoides',
    latinName: 'Os sphenoidale',
    synonyms: ['esfenoides', 'hueso clave de la base'],
    region: 'craneo',
    subgroup: 'Neurocráneo',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description:
      'Hueso impar en forma de mariposa o murciélago situado en el centro de la base craneal. Actúa como «piedra angular» que articula con todos los demás huesos del neurocráneo.',
    landmarks: [
      'Cuerpo con silla turca y fosa hipofisaria',
      'Alas menores y conducto óptico (nervio óptico II y arteria oftálmica)',
      'Fisura orbitaria superior (pares III, IV, V1 y VI)',
      'Alas mayores: agujeros redondo (V2), oval (V3) y espinoso (art. meníngea media)',
      'Apófisis pterigoides (láminas medial y lateral)',
    ],
    articulations: [
      'frontal-bone',
      'right-parietal-bone',
      'left-parietal-bone',
      'occipital-bone',
      'right-temporal-bone',
      'left-temporal-bone',
      'ethmoid-bone',
      'vomer',
      'right-zygomatic-bone',
      'left-zygomatic-bone',
      'right-palatine-bone',
      'left-palatine-bone',
    ],
    muscleAttachments: ['Pterigoideos medial y lateral', 'Temporal', 'Constrictor superior de la faringe', 'Elevador del párpado superior'],
    clinicalPearl:
      'Los adenomas hipofisarios agrandan la silla turca y comprimen el quiasma óptico causando hemianopsia bitemporal. El abordaje quirúrgico transesfenoidal utiliza los senos esfenoidales para alcanzar la hipófisis.',
  },
  {
    id: 'ethmoid-bone',
    fma: 'FMA52740',
    spanishName: 'Hueso etmoides',
    latinName: 'Os ethmoidale',
    synonyms: ['etmoides'],
    region: 'craneo',
    subgroup: 'Neurocráneo',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description:
      'Hueso impar, ligero y esponjoso situado entre ambas órbitas. Contribuye al piso anterior del cráneo, la pared medial de las órbitas, el tabique nasal y los cornetes superior y medio.',
    landmarks: [
      'Lámina cribosa (filetes del nervio olfatorio I)',
      'Apófisis crista galli (inserción de la hoz del cerebro)',
      'Lámina perpendicular (porción superior del tabique nasal)',
      'Laberintos etmoidales (celdillas aéreas)',
      'Lámina orbitaria (papirácea) y cornetes nasales superior y medio',
    ],
    articulations: [
      'frontal-bone',
      'sphenoid-bone',
      'vomer',
      'right-nasal-bone',
      'left-nasal-bone',
      'right-maxilla',
      'left-maxilla',
      'right-lacrimal-bone',
      'left-lacrimal-bone',
      'right-palatine-bone',
      'left-palatine-bone',
      'right-inferior-nasal-concha',
      'left-inferior-nasal-concha',
    ],
    muscleAttachments: ['No posee inserciones musculares significativas; da anclaje a la hoz del cerebro'],
    clinicalPearl:
      'Las fracturas de la lámina cribosa seccionan los filetes olfatorios produciendo anosmia y rinorrea de LCR. Su lámina papirácea es tan delgada que una etmoiditis puede propagarse hacia la órbita.',
  },
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-nasal-bone`,
      fma: side === 'right' ? 'FMA53647' : 'FMA53648',
      spanishName: `Hueso nasal ${sideLabel(lat)}`,
      latinName: `Os nasale (${sideLatin(lat)})`,
      synonyms: ['hueso propio de la nariz'],
      region: 'craneo',
      subgroup: 'Viscerocráneo',
      division: 'axial',
      boneType: 'plano',
      laterality: lat,
      pairId: `${opp}-nasal-bone`,
      description:
        'Pequeño hueso plano y rectangular que forma junto a su homólogo el puente óseo de la nariz y el límite superior de la abertura piriforme.',
      landmarks: ['Borde superior frontonasal', 'Sutura internasal', 'Agujero nasal (vasos nasales externos)', 'Surco etmoidal interno'],
      articulations: ['frontal-bone', 'ethmoid-bone', `${side}-maxilla`, `${opp}-nasal-bone`],
      muscleAttachments: ['Prócer (piramidal)', 'Porción transversa del músculo nasal'],
      clinicalPearl:
        'Son los huesos faciales que se fracturan con mayor frecuencia en traumatismos directos; es clave descartar hematoma del tabique nasal por riesgo de necrosis cartilaginosa.',
    };
  }),
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-lacrimal-bone`,
      fma: side === 'right' ? 'FMA53645' : 'FMA53646',
      spanishName: `Hueso lagrimal ${sideLabel(lat)}`,
      latinName: `Os lacrimale (${sideLatin(lat)})`,
      synonyms: ['unguis', 'hueso unguis'],
      region: 'craneo',
      subgroup: 'Viscerocráneo',
      division: 'axial',
      boneType: 'plano',
      laterality: lat,
      pairId: `${opp}-lacrimal-bone`,
      description:
        'El hueso más pequeño y frágil de la cara, situado en la porción anteromedial de la órbita. Participa en la fosa del saco lagrimal y el conducto nasolagrimal.',
      landmarks: ['Cresta lagrimal posterior', 'Surco lagrimal', 'Gancho lagrimal'],
      articulations: ['frontal-bone', 'ethmoid-bone', `${side}-maxilla`, `${side}-inferior-nasal-concha`],
      muscleAttachments: ['Porción lagrimal del orbicular del ojo (músculo de Horner)'],
      clinicalPearl:
        'La obstrucción distal al saco lagrimal provoca epífora y dacriocistitis; la dacriocistorrinostomía crea una comunicación directa entre el saco lagrimal y el meato nasal medio.',
    };
  }),
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-zygomatic-bone`,
      fma: side === 'right' ? 'FMA52892' : 'FMA52893',
      spanishName: `Hueso cigomático ${sideLabel(lat)}`,
      latinName: `Os zygomaticum (${sideLatin(lat)})`,
      synonyms: ['malar', 'pómulo', 'hueso malar'],
      region: 'craneo',
      subgroup: 'Viscerocráneo',
      division: 'axial',
      boneType: 'irregular',
      laterality: lat,
      pairId: `${opp}-zygomatic-bone`,
      description:
        'Hueso par que forma la prominencia de la mejilla, el reborde inferolateral de la órbita y parte del arco cigomático.',
      landmarks: ['Apófisis frontal', 'Apófisis temporal (arco cigomático)', 'Apófisis maxilar', 'Agujero cigomaticofacial y cigomaticotemporal'],
      articulations: ['frontal-bone', 'sphenoid-bone', `${side}-temporal-bone`, `${side}-maxilla`],
      muscleAttachments: ['Masetero', 'Cigomático mayor y menor'],
      clinicalPearl:
        'En el traumatismo cigomático-maxilar en «trípode» suelen fracturarse sus tres uniones (frontocigomática, arco cigomático y reborde infraorbitario), produciendo asimetría facial, diplopía y parestesia infraorbitaria.',
    };
  }),
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-maxilla`,
      fma: side === 'right' ? 'FMA53649' : 'FMA53650',
      spanishName: `Maxilar ${sideLabel(lat)}`,
      latinName: `Maxilla (${sideLatin(lat)})`,
      synonyms: ['maxilar superior'],
      region: 'craneo',
      subgroup: 'Viscerocráneo',
      division: 'axial',
      boneType: 'irregular',
      laterality: lat,
      pairId: `${opp}-maxilla`,
      description:
        'Hueso central par del macizo facial que sostiene las piezas dentarias superiores, forma la mayor parte del paladar duro, el piso de la órbita y las paredes laterales de las fosas nasales. Aloja el seno maxilar.',
      landmarks: [
        'Agujero infraorbitario (nervio infraorbitario V2)',
        'Apófisis alveolar (alvéolos dentarios superiores)',
        'Apófisis palatina (dos tercios anteriores del paladar duro)',
        'Apófisis frontal y cigomática',
        'Seno maxilar (el más voluminoso de los senos paranasales)',
      ],
      articulations: [
        'frontal-bone',
        'ethmoid-bone',
        `${side}-nasal-bone`,
        `${side}-lacrimal-bone`,
        `${side}-zygomatic-bone`,
        `${side}-palatine-bone`,
        `${side}-inferior-nasal-concha`,
        'vomer',
        `${opp}-maxilla`,
      ],
      muscleAttachments: ['Elevador del labio superior', 'Buccinador', 'Orbicular de la boca', 'Elevador del ángulo de la boca'],
      clinicalPearl:
        'Las fracturas del tercio medio facial se clasifican según Le Fort I, II y III. El drenaje del seno maxilar hacia el meato medio es alto respecto al piso, favoreciendo sinusitis crónicas.',
    };
  }),
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-palatine-bone`,
      fma: side === 'right' ? 'FMA53655' : 'FMA53656',
      spanishName: `Hueso palatino ${sideLabel(lat)}`,
      latinName: `Os palatinum (${sideLatin(lat)})`,
      synonyms: ['palatino'],
      region: 'craneo',
      subgroup: 'Viscerocráneo',
      division: 'axial',
      boneType: 'irregular',
      laterality: lat,
      pairId: `${opp}-palatine-bone`,
      description:
        'Hueso par en forma de «L» ubicado detrás del maxilar. Forma el tercio posterior del paladar duro, parte de la pared lateral nasal y una pequeña porción del piso orbitario.',
      landmarks: ['Lámina horizontal', 'Lámina perpendicular', 'Escotadura esfenopalatina', 'Agujero palatino mayor y menores'],
      articulations: ['sphenoid-bone', 'ethmoid-bone', `${side}-maxilla`, `${side}-inferior-nasal-concha`, 'vomer', `${opp}-palatine-bone`],
      muscleAttachments: ['Pterigoideo medial (apófisis piramidal)', 'Músculo de la úvula', 'Tensor del velo del paladar'],
      clinicalPearl:
        'Por el agujero esfenopalatino (entre palatino y esfenoides) ingresa la arteria esfenopalatina, principal fuente de epistaxis posteriores graves.',
    };
  }),
  ...(['right', 'left'] as const).map((side): BoneRecord => {
    const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
    const opp = side === 'right' ? 'left' : 'right';
    return {
      id: `${side}-inferior-nasal-concha`,
      fma: side === 'right' ? 'FMA54737' : 'FMA54738',
      spanishName: `Cornete nasal inferior ${sideLabel(lat)}`,
      latinName: `Concha nasalis inferior (${sideLatin(lat)})`,
      synonyms: ['concha nasal inferior', 'cornete inferior'],
      region: 'craneo',
      subgroup: 'Viscerocráneo',
      division: 'axial',
      boneType: 'irregular',
      laterality: lat,
      pairId: `${opp}-inferior-nasal-concha`,
      description:
        'A diferencia de los cornetes superior y medio (partes del etmoides), es un hueso independiente que se curva sobre la pared lateral nasal delimitando el meato nasal inferior.',
      landmarks: ['Apófisis lagrimal', 'Apófisis maxilar', 'Apófisis etmoidal'],
      articulations: ['ethmoid-bone', `${side}-lacrimal-bone`, `${side}-maxilla`, `${side}-palatine-bone`],
      muscleAttachments: ['Sin inserciones musculares directas'],
      clinicalPearl:
        'Bajo el cornete nasal inferior (meato inferior) desemboca el conducto nasolagrimal; la hipertrofia de su mucosa es causa frecuente de obstrucción nasal crónica.',
    };
  }),
  {
    id: 'vomer',
    fma: 'FMA9710',
    spanishName: 'Vómer',
    latinName: 'Vomer',
    synonyms: ['vomer', 'tabique nasal óseo'],
    region: 'craneo',
    subgroup: 'Viscerocráneo',
    division: 'axial',
    boneType: 'plano',
    laterality: 'impar',
    description:
      'Hueso impar, delgado y en forma de reja de arado que constituye la porción posteroinferior del tabique nasal óseo.',
    landmarks: ['Alas del vómer (esquindilesis esfenovomeriana)', 'Borde posterior libre (separa las coanas)', 'Surco nasopalatino'],
    articulations: ['sphenoid-bone', 'ethmoid-bone', 'right-maxilla', 'left-maxilla', 'right-palatine-bone', 'left-palatine-bone'],
    muscleAttachments: ['Sin inserciones musculares directas'],
    clinicalPearl:
      'La desviación del tabique nasal (frecuentemente a nivel de la unión vómer-etmoides-cartílago septal) puede causar obstrucción aérea unilateral y sinusitis a repetición.',
  },
  {
    id: 'mandible',
    fma: 'FMA52748',
    spanishName: 'Mandíbula',
    latinName: 'Mandibula',
    synonyms: ['maxilar inferior', 'quijada'],
    region: 'craneo',
    subgroup: 'Viscerocráneo',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description:
      'Único hueso móvil del macizo facial (junto con los huesecillos del oído). Presenta un cuerpo en forma de herradura y dos ramas ascendentes que forman la articulación temporomandibular (ATM).',
    landmarks: [
      'Cóndilo mandibular y cuello (ATM)',
      'Apófisis coronoides y escotadura mandibular',
      'Ángulo mandibular (gonion)',
      'Agujero mandibular (língula de Spix) y agujero mentoniano',
      'Porción alveolar y sínfisis mentoniana',
    ],
    articulations: ['right-temporal-bone', 'left-temporal-bone'],
    muscleAttachments: ['Masetero', 'Temporal', 'Pterigoideo medial', 'Pterigoideo lateral', 'Milohioideo', 'Genihioideo', 'Digástrico (vientre anterior)'],
    clinicalPearl:
      'Por su forma de anillo cerrado junto con el cráneo, las fracturas mandibulares suelen ser bilaterales o dobles (ej. cuerpo contralateral + cóndilo). El bloqueo del nervio alveolar inferior en la língula anestesia la hemiarcada inferior.',
  },
  {
    id: 'hyoid-bone',
    fma: 'FMA52749',
    spanishName: 'Hueso hioides',
    latinName: 'Os hyoideum',
    synonyms: ['hioides'],
    region: 'craneo',
    subgroup: 'Hioides',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description:
      'Hueso impar en forma de «U» situado en la cara anterior del cuello a nivel de C3. Es el único hueso del esqueleto que no se articula directamente con ningún otro hueso; se suspende mediante ligamentos y músculos.',
    landmarks: ['Cuerpo del hioides', 'Astas mayores (cornua majora)', 'Astas menores (ligamento estilohioideo)'],
    articulations: [],
    muscleAttachments: ['Suprahioideos (digástrico, estilohioideo, milohioideo, genihioideo)', 'Infrahioideos (esternohioideo, omohioideo, tirohioideo)', 'Hiogloso', 'Constrictor medio de la faringe'],
    clinicalPearl:
      'Es esencial para la deglución y la fonación al estabilizar la lengua y la laringe. Su fractura tiene alta relevancia en medicina legal (sospecha de estrangulamiento).',
  },
];

// ===== VERTEBRAE, SACRUM & DISCS (48 structures) =====
const VERTEBRAE: BoneRecord[] = [
  {
    id: 'atlas-c1',
    fma: 'FMA12519',
    spanishName: 'Atlas (C1)',
    latinName: 'Atlas (C1)',
    synonyms: ['C1', 'primera vértebra cervical'],
    region: 'columna',
    subgroup: 'Columna cervical',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description:
      'Primera vértebra cervical en forma de anillo óseo: carece de cuerpo vertebral y de apófisis espinosa. Sostiene el cráneo mediante sus masas laterales.',
    landmarks: [
      'Arco anterior con fosita del diente',
      'Arco posterior con surco para la arteria vertebral',
      'Masas laterales con carillas articulares superiores cóncavas',
      'Apófisis transversas con agujeros transversos',
      'Tubérculo para el ligamento transverso del atlas',
    ],
    articulations: ['occipital-bone', 'axis-c2'],
    muscleAttachments: ['Recto posterior menor de la cabeza', 'Oblicuo superior e inferior de la cabeza', 'Largo del cuello'],
    clinicalPearl:
      'La fractura de Jefferson es un estallido del anillo de C1 (habitualmente en cuatro fragmentos) por carga axial sobre el vértice craneal (ej. zambullidas en aguas poco profundas).',
  },
  {
    id: 'axis-c2',
    fma: 'FMA12520',
    spanishName: 'Axis (C2)',
    latinName: 'Axis (C2)',
    synonyms: ['C2', 'segunda vértebra cervical'],
    region: 'columna',
    subgroup: 'Columna cervical',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description:
      'Segunda vértebra cervical. Se distingue por la apófisis odontoides (diente), que asciende para articularse con el arco anterior del atlas formando un pivote rotacional.',
    landmarks: ['Apófisis odontoides (diente del axis)', 'Carillas articulares superiores planas', 'Apófisis espinosa bífida y robusta', 'Agujeros transversos'],
    articulations: ['atlas-c1', 'intervertebral-disc-c2-c3', 'third-cervical-vertebra-c3'],
    muscleAttachments: ['Oblicuo inferior de la cabeza', 'Recto posterior mayor', 'Semiespinoso cervical', 'Esplenio del cuello'],
    clinicalPearl:
      'La articulación atlantoaxoidea media permite casi el 50 % de la rotación cervical («no»). La fractura del ahorcado (Hangman) compromete la pars interarticularis bilateral de C2; las fracturas del diente tipo II tienen alto riesgo de pseudoartrosis.',
  },
];

const C_NAMES = [
  ['third', 'c3', '3.ª', 'Tercera', 'FMA12521', 'atlas-c1', 'axis-c2', 'fourth-cervical-vertebra-c4', 'c2-c3', 'c3-c4'],
  ['fourth', 'c4', '4.ª', 'Cuarta', 'FMA12522', '', 'third-cervical-vertebra-c3', 'fifth-cervical-vertebra-c5', 'c3-c4', 'c4-c5'],
  ['fifth', 'c5', '5.ª', 'Quinta', 'FMA12523', '', 'fourth-cervical-vertebra-c4', 'sixth-cervical-vertebra-c6', 'c4-c5', 'c5-c6'],
  ['sixth', 'c6', '6.ª', 'Sexta', 'FMA12524', '', 'fifth-cervical-vertebra-c5', 'seventh-cervical-vertebra-c7', 'c5-c6', 'c6-c7'],
  ['seventh', 'c7', '7.ª', 'Séptima', 'FMA12525', '', 'sixth-cervical-vertebra-c6', 'first-thoracic-vertebra-t1', 'c6-c7', 'c7-t1'],
] as const;

for (const [word, code, ord, label, fma, , prev, next, dPrev, dNext] of C_NAMES) {
  const isC7 = code === 'c7';
  const isC6 = code === 'c6';
  VERTEBRAE.push({
    id: `${word}-cervical-vertebra-${code}`,
    fma,
    spanishName: isC7 ? 'Vértebra prominente (C7)' : `${label} vértebra cervical (${code.toUpperCase()})`,
    latinName: isC7 ? 'Vertebra prominens (C7)' : `Vertebra cervicalis ${code.slice(1)} (${code.toUpperCase()})`,
    synonyms: [code.toUpperCase(), `${ord} cervical`, ...(isC7 ? ['vértebra prominente'] : [])],
    region: 'columna',
    subgroup: 'Columna cervical',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description: isC7
      ? 'Vértebra de transición cervicotorácica con apófisis espinosa larga, única (no bífida) y fácilmente palpable en la base posterior del cuello.'
      : isC6
        ? 'Vértebra cervical típica cuyo tubérculo anterior de la apófisis transversa (tubérculo carotídeo de Chassaignac) está muy desarrollado y permite comprimir la arteria carótida común.'
        : `Vértebra cervical típica (${code.toUpperCase()}) caracterizada por cuerpo pequeño ovalado, agujero vertebral triangular, apófisis unciformes, espinosa bífida y agujeros transversos para los vasos vertebrales.`,
    landmarks: isC7
      ? ['Apófisis espinosa prominente no bífida', 'Agujero transverso pequeño (generalmente solo vena vertebral)', 'Apófisis articulares de transición']
      : [
          'Cuerpo con apófisis unciformes (articulaciones uncovertebrales)',
          'Agujero transverso (arteria y vena vertebrales)',
          ...(isC6 ? ['Tubérculo carotídeo de Chassaignac'] : ['Tubérculos anterior y posterior transversos']),
          'Apófisis espinosa corta y bífida',
        ],
    articulations: [prev, next, `intervertebral-disc-${dPrev}`, `intervertebral-disc-${dNext}`],
    muscleAttachments: ['Escalenos (anterior/medio/posterior)', 'Largo del cuello', 'Esplenio', 'Trapecio (ligamento nucal)', 'Elevador de la escápula'],
    clinicalPearl: isC7
      ? 'La apófisis espinosa de C7 es un reparo superficial clave para contar niveles vertebrales en exploración física e imagen. Las raíces cervicales salen por encima del pedículo correspondiente hasta C7; C8 emerge entre C7 y T1.'
      : isC6
        ? 'El nivel C6 sirve de referencia para el cartílago cricoides, el inicio del esófago y la tráquea, y la entrada de la arteria vertebral en el agujero transverso.'
        : `En el síndrome radicular cervical, la raíz nerviosa comprimida suele corresponder a la vértebra inferior (ej. hernia en ${dNext.toUpperCase()} afecta la raíz ${code === 'c3' ? 'C4' : code === 'c4' ? 'C5' : 'C6'}).`,
  });
}

const T_META = [
  ['first', 1, 'FMA9165', 'seventh-cervical-vertebra-c7', 'second-thoracic-vertebra-t2', 'c7-t1', 't1-t2'],
  ['second', 2, 'FMA9187', 'first-thoracic-vertebra-t1', 'third-thoracic-vertebra-t3', 't1-t2', 't2-t3'],
  ['third', 3, 'FMA9209', 'second-thoracic-vertebra-t2', 'fourth-thoracic-vertebra-t4', 't2-t3', 't3-t4'],
  ['fourth', 4, 'FMA9248', 'third-thoracic-vertebra-t3', 'fifth-thoracic-vertebra-t5', 't3-t4', 't4-t5'],
  ['fifth', 5, 'FMA9922', 'fourth-thoracic-vertebra-t4', 'sixth-thoracic-vertebra-t6', 't4-t5', 't5-t6'],
  ['sixth', 6, 'FMA9945', 'fifth-thoracic-vertebra-t5', 'seventh-thoracic-vertebra-t7', 't5-t6', 't6-t7'],
  ['seventh', 7, 'FMA9968', 'sixth-thoracic-vertebra-t6', 'eighth-thoracic-vertebra-t8', 't6-t7', 't7-t8'],
  ['eighth', 8, 'FMA9991', 'seventh-thoracic-vertebra-t7', 'ninth-thoracic-vertebra-t9', 't7-t8', 't8-t9'],
  ['ninth', 9, 'FMA10014', 'eighth-thoracic-vertebra-t8', 'tenth-thoracic-vertebra-t10', 't8-t9', 't9-t10'],
  ['tenth', 10, 'FMA10037', 'ninth-thoracic-vertebra-t9', 'eleventh-thoracic-vertebra-t11', 't9-t10', 't10-t11'],
  ['eleventh', 11, 'FMA10059', 'tenth-thoracic-vertebra-t10', 'twelfth-thoracic-vertebra-t12', 't10-t11', 't11-t12'],
  ['twelfth', 12, 'FMA10081', 'eleventh-thoracic-vertebra-t11', 'first-lumbar-vertebra-l1', 't11-t12', 't12-l1'],
] as const;

const ORD_WORD = ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima', 'Undécima', 'Duodécima'];
const RIB_WORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

for (const [word, num, fma, prev, next, dPrev, dNext] of T_META) {
  const ribName = RIB_WORD[num - 1];
  const prevRibName = num > 1 ? RIB_WORD[num - 2] : null;
  const isAtipic = num === 1 || num >= 10;
  const arts = [prev, next, `intervertebral-disc-${dPrev}`, `intervertebral-disc-${dNext}`, `right-${ribName}-rib`, `left-${ribName}-rib`];
  if (prevRibName && num <= 10) {
    arts.push(`right-${prevRibName}-rib`, `left-${prevRibName}-rib`);
  }
  const specialNote =
    num === 1
      ? ' Nivel de transición cervicotorácica con fosita costal superior completa para la 1.ª costilla.'
      : num === 4
        ? ' Referencia anatómica del ángulo esternal de Louis, bifurcación traqueal (carina) y plano del arco aórtico.'
        : num === 8
          ? ' Referencia del hiato de la vena cava inferior en el diafragma.'
          : num === 10
            ? ' Referencia del hiato esofágico del diafragma y fosita costal única completa.'
            : num === 12
              ? ' Nivel de transición toracolumbar y del hiato aórtico del diafragma; apófisis articulares inferiores orientadas como lumbares.'
              : '';
  VERTEBRAE.push({
    id: `${word}-thoracic-vertebra-t${num}`,
    fma,
    spanishName: `${ORD_WORD[num - 1]} vértebra torácica (T${num})`,
    latinName: `Vertebra thoracica ${num} (T${num})`,
    synonyms: [`T${num}`, `D${num}`, `dorsal ${num}`],
    region: 'columna',
    subgroup: 'Columna torácica',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description: `${isAtipic ? 'Vértebra torácica atípica' : 'Vértebra torácica típica'} con cuerpo acorazonado, agujero vertebral circular, fositas costales para articularse con las costillas y apófisis espinosa larga e inclinada caudalmente.${specialNote}`,
    landmarks: [
      num <= 9 ? 'Fositas costales (hemifacetas) superior e inferior en el cuerpo' : 'Fosita costal única completa en el cuerpo',
      num <= 10 ? 'Fosita costal transversa para el tubérculo costal' : 'Sin fosita costal transversa (costillas flotantes)',
      'Apófisis espinosa larga y oblicua inferiormente',
      'Apófisis articulares orientadas en el plano coronal',
    ],
    articulations: arts,
    muscleAttachments: ['Erector de la columna', 'Trapecio', 'Romboides', 'Serrato posterior', 'Rotadores y multífidos', 'Intercostales'],
    clinicalPearl:
      num === 4
        ? 'El plano transverso T4–T5 (ángulo de Louis) divide el mediastino superior del inferior y coincide con la carina traqueal y la entrada de la vena ácigos en la VCS.'
        : num === 12
          ? 'La unión toracolumbar (T12–L1) es una de las zonas más vulnerables a fracturas por compresión o flexión-distracción porque pasa de una columna rígida a una móvil.'
          : `La orientación coronal de las facetas torácicas permite buena rotación axial pero limita la flexoextensión; la cifosis torácica exagerada en adultos mayores suele deberse a fracturas osteoporóticas en cuña.`,
  });
}

const L_META = [
  ['first', 1, 'FMA13072', 'twelfth-thoracic-vertebra-t12', 'second-lumbar-vertebra-l2', 't12-l1', 'l1-l2'],
  ['second', 2, 'FMA13073', 'first-lumbar-vertebra-l1', 'third-lumbar-vertebra-l3', 'l1-l2', 'l2-l3'],
  ['third', 3, 'FMA13074', 'second-lumbar-vertebra-l2', 'fourth-lumbar-vertebra-l4', 'l2-l3', 'l3-l4'],
  ['fourth', 4, 'FMA13075', 'third-lumbar-vertebra-l3', 'fifth-lumbar-vertebra-l5', 'l3-l4', 'l4-l5'],
  ['fifth', 5, 'FMA13076', 'fourth-lumbar-vertebra-l4', 'sacrum', 'l4-l5', 'l5-s1'],
] as const;

for (const [word, num, fma, prev, next, dPrev, dNext] of L_META) {
  const pearl =
    num === 1
      ? 'El cono medular suele terminar a nivel del borde inferior de L1 o disco L1–L2 en el adulto, por lo que las punciones lumbares se realizan por debajo de L2.'
      : num === 4
        ? 'La línea bicrestal (de Tuffier) que une ambas crestas ilíacas cruza habitualmente L4 o el espacio L4–L5: es el reparo clásico para realizar la punción lumbar segura.'
        : num === 5
          ? 'L5 es la vértebra más grande y soporta todo el peso axial antes de transmitirlo al sacro. La espondilólisis afecta su pars interarticularis y puede producir espondilolistesis.'
          : `Las vértebras lumbares carecen de fositas costales y agujeros transversos; su gran cuerpo reniforme soporta la carga máxima de la bipedestación.`;
  VERTEBRAE.push({
    id: `${word}-lumbar-vertebra-l${num}`,
    fma,
    spanishName: `${ORD_WORD[num - 1]} vértebra lumbar (L${num})`,
    latinName: `Vertebra lumbalis ${num} (L${num})`,
    synonyms: [`L${num}`, `lumbar ${num}`],
    region: 'columna',
    subgroup: 'Columna lumbar',
    division: 'axial',
    boneType: 'irregular',
    laterality: 'impar',
    description: `Vértebra lumbar (${`L${num}`}) de cuerpo voluminoso y reniforme, pedículos robustos, apófisis costiformes largas y apófisis espinosa cuadrangular horizontal adaptada para soportar altas cargas axiales.`,
    landmarks: [
      'Cuerpo reniforme de gran volumen',
      'Apófisis costiformes (transversas largas)',
      'Apófisis mamilares y accesorias',
      'Apófisis articulares orientadas en el plano sagital',
      'Apófisis espinosa corta, gruesa y horizontal',
    ],
    articulations: [prev, next, `intervertebral-disc-${dPrev}`, `intervertebral-disc-${dNext}`],
    muscleAttachments: ['Psoas mayor', 'Cuadrado lumbar', 'Erector de la columna', 'Multífidos', 'Dorsal ancho (fascia toracolumbar)'],
    clinicalPearl: pearl,
  });
}

VERTEBRAE.push({
  id: 'sacrum',
  fma: 'FMA16202',
  spanishName: 'Sacro',
  latinName: 'Os sacrum',
  synonyms: ['hueso sacro', 'S1-S5'],
  region: 'columna',
  subgroup: 'Sacro',
  division: 'axial',
  boneType: 'irregular',
  laterality: 'impar',
  description:
    'Hueso grande y triangular formado por la fusión de cinco vértebras sacras (S1–S5). Transmite el peso del tronco desde la columna vertebral hacia los huesos coxales a través de las articulaciones sacroilíacas.',
  landmarks: [
    'Promontorio del sacro (límite posterior del estrecho superior pélvico)',
    'Alas del sacro y carillas auriculares (art. sacroilíacas)',
    'Agujeros sacros anteriores y posteriores (4 pares)',
    'Cresta sacra media, intermedia y lateral',
    'Conducto sacro e hiato sacro (anestesia caudal)',
  ],
  articulations: ['fifth-lumbar-vertebra-l5', 'intervertebral-disc-l5-s1', 'right-hip-bone', 'left-hip-bone'],
  muscleAttachments: ['Piriforme (cara anterior)', 'Glúteo mayor', 'Ilíaco', 'Erector de la columna', 'Cocígeo'],
  clinicalPearl:
    'El hiato sacro (entre las astas del sacro) es la vía anatómica para el bloqueo epidural caudal. En el esqueleto de referencia se modela hasta el sacro (el cóccix no está presente en esta malla base).',
});

const DISC_SPECS: [string, string, string, string][] = [
  ['c2-c3', 'FMA25058', 'axis-c2', 'third-cervical-vertebra-c3'],
  ['c3-c4', 'FMA13896', 'third-cervical-vertebra-c3', 'fourth-cervical-vertebra-c4'],
  ['c4-c5', 'FMA13897', 'fourth-cervical-vertebra-c4', 'fifth-cervical-vertebra-c5'],
  ['c5-c6', 'FMA13898', 'fifth-cervical-vertebra-c5', 'sixth-cervical-vertebra-c6'],
  ['c6-c7', 'FMA13899', 'sixth-cervical-vertebra-c6', 'seventh-cervical-vertebra-c7'],
  ['c7-t1', 'FMA13900', 'seventh-cervical-vertebra-c7', 'first-thoracic-vertebra-t1'],
  ['t1-t2', 'FMA10458', 'first-thoracic-vertebra-t1', 'second-thoracic-vertebra-t2'],
  ['t2-t3', 'FMA13495', 'second-thoracic-vertebra-t2', 'third-thoracic-vertebra-t3'],
  ['t3-t4', 'FMA13500', 'third-thoracic-vertebra-t3', 'fourth-thoracic-vertebra-t4'],
  ['t4-t5', 'FMA13501', 'fourth-thoracic-vertebra-t4', 'fifth-thoracic-vertebra-t5'],
  ['t5-t6', 'FMA13502', 'fifth-thoracic-vertebra-t5', 'sixth-thoracic-vertebra-t6'],
  ['t6-t7', 'FMA13503', 'sixth-thoracic-vertebra-t6', 'seventh-thoracic-vertebra-t7'],
  ['t7-t8', 'FMA13504', 'seventh-thoracic-vertebra-t7', 'eighth-thoracic-vertebra-t8'],
  ['t8-t9', 'FMA13505', 'eighth-thoracic-vertebra-t8', 'ninth-thoracic-vertebra-t9'],
  ['t9-t10', 'FMA13506', 'ninth-thoracic-vertebra-t9', 'tenth-thoracic-vertebra-t10'],
  ['t10-t11', 'FMA13507', 'tenth-thoracic-vertebra-t10', 'eleventh-thoracic-vertebra-t11'],
  ['t11-t12', 'FMA13508', 'eleventh-thoracic-vertebra-t11', 'twelfth-thoracic-vertebra-t12'],
  ['t12-l1', 'FMA13509', 'twelfth-thoracic-vertebra-t12', 'first-lumbar-vertebra-l1'],
  ['l1-l2', 'FMA16033', 'first-lumbar-vertebra-l1', 'second-lumbar-vertebra-l2'],
  ['l2-l3', 'FMA16034', 'second-lumbar-vertebra-l2', 'third-lumbar-vertebra-l3'],
  ['l3-l4', 'FMA16035', 'third-lumbar-vertebra-l3', 'fourth-lumbar-vertebra-l4'],
  ['l4-l5', 'FMA16036', 'fourth-lumbar-vertebra-l4', 'fifth-lumbar-vertebra-l5'],
  ['l5-s1', 'FMA16037', 'fifth-lumbar-vertebra-l5', 'sacrum'],
];

for (const [level, fma, upper, lower] of DISC_SPECS) {
  const up = level.toUpperCase().replace('-', '–');
  const isHighYield = level === 'l4-l5' || level === 'l5-s1' || level === 'c5-c6' || level === 'c6-c7';
  const pearl =
    level === 'l4-l5'
      ? 'Una de las hernias discales más frecuentes: una protrusión posterolateral L4–L5 comprime típicamente la raíz transeúnte L5 (debilidad para la dorsiflexión del hallux).'
      : level === 'l5-s1'
        ? 'Sitio clásico de hernia lumbar junto con L4–L5: la hernia posterolateral L5–S1 suele comprimir la raíz S1 (disminución del reflejo aquíleo y debilidad en flexión plantar).'
        : level === 'c5-c6'
          ? 'Junto con C6–C7, es el disco cervical más afectado por hernia o espondilosis; comprime la raíz C6 (parestesias en pulgar e índice y reflejo bicipital alterado).'
          : level === 'c6-c7'
            ? 'Nivel cervical de muy alta frecuencia de herniación; suele comprometer la raíz C7 (reflejo tricipital disminuido y debilidad en extensión del codo).'
            : `Su núcleo pulposo es avascular y se nutre por difusión a través de los platillos cartilaginosos. ${isHighYield ? '' : 'Las hernias suelen ocurrir posterolateralmente donde el ligamento longitudinal posterior es más estrecho.'}`;
  VERTEBRAE.push({
    id: `intervertebral-disc-${level}`,
    fma,
    spanishName: `Disco intervertebral ${up}`,
    latinName: `Discus intervertebralis ${up}`,
    synonyms: [`disco ${level}`, `disco ${up}`, 'fibrocartílago intervertebral'],
    region: 'columna',
    subgroup: 'Discos intervertebrales',
    division: 'axial',
    boneType: 'cartilago',
    laterality: 'impar',
    description: `Articulación cartilaginosa secundaria (sínfisis) entre los cuerpos vertebrales de ${up}. Compuesto por un anillo fibroso periférico laminado y un núcleo pulposo central rico en proteoglicanos y agua.`,
    landmarks: ['Anillo fibroso (fibras concéntricas de colágeno tipo I)', 'Núcleo pulposo (resiste compresión y distribuye cargas)', 'Platillos cartilaginosos terminales'],
    articulations: [upper, lower],
    muscleAttachments: ['Sin inserciones musculares directas; reforzado por los ligamentos longitudinales anterior y posterior'],
    clinicalPearl: pearl,
  });
}

// ===== THORAX: STERNUM, RIBS, COSTAL CARTILAGES (43 structures) =====
const THORAX: BoneRecord[] = [
  {
    id: 'manubrium-of-sternum',
    fma: 'FMA7486',
    spanishName: 'Manubrio del esternón',
    latinName: 'Manubrium sterni',
    synonyms: ['manubrio esternal'],
    region: 'torax',
    subgroup: 'Esternón',
    division: 'axial',
    boneType: 'plano',
    laterality: 'impar',
    description:
      'Porción superior y más ancha del esternón. Se sitúa frente a las vértebras T3–T4 y presenta escotaduras para la yugular, las clavículas y las primeras costillas.',
    landmarks: ['Escotadura yugular (supraesternal)', 'Escotaduras claviculares (art. esternoclavicular)', 'Escotaduras costales para el 1.er y mitad superior del 2.º cartílago', 'Ángulo esternal (de Louis) en su unión con el cuerpo'],
    articulations: ['right-clavicle', 'left-clavicle', 'body-of-sternum', 'right-first-costal-cartilage', 'left-first-costal-cartilage', 'right-second-costal-cartilage', 'left-second-costal-cartilage'],
    muscleAttachments: ['Esternocleidomastoideo', 'Pectoral mayor', 'Esternohioideo', 'Esternotiroideo'],
    clinicalPearl:
      'El ángulo esternal (de Louis), en la sínfisis manubrioesternal, es el reparo clínico por excelencia para localizar el 2.º cartílago costal y contar espacios intercostales en la auscultación cardíaca.',
  },
  {
    id: 'body-of-sternum',
    fma: 'FMA7487',
    spanishName: 'Cuerpo del esternón',
    latinName: 'Corpus sterni',
    synonyms: ['gladiolo', 'cuerpo esternal'],
    region: 'torax',
    subgroup: 'Esternón',
    division: 'axial',
    boneType: 'plano',
    laterality: 'impar',
    description:
      'Segmento central, plano y alargado del esternón situado frente a T5–T9. Recibe los cartílagos costales 2.º al 7.º y alberga abundante médula ósea roja durante toda la vida.',
    landmarks: ['Crestas transversales (líneas de fusión de esternebras)', 'Escotaduras costales laterales (2.ª a 7.ª)', 'Unión manubrioesternal (arriba) y xifoesternal (abajo)'],
    articulations: [
      'manubrium-of-sternum',
      'xiphoid-process',
      'right-second-costal-cartilage',
      'left-second-costal-cartilage',
      'right-third-costal-cartilage',
      'left-third-costal-cartilage',
      'right-fourth-costal-cartilage',
      'left-fourth-costal-cartilage',
      'right-fifth-costal-cartilage',
      'left-fifth-costal-cartilage',
      'right-sixth-costal-cartilage',
      'left-sixth-costal-cartilage',
      'right-seventh-costal-cartilage',
      'left-seventh-costal-cartilage',
    ],
    muscleAttachments: ['Pectoral mayor', 'Transverso del tórax'],
    clinicalPearl:
      'Es el sitio elegido para la esternotomía media en cirugía cardíaca y un lugar clásico de aspirado de médula ósea. La línea media de su mitad inferior es el punto de referencia para las compresiones torácicas de RCP.',
  },
  {
    id: 'xiphoid-process',
    fma: 'FMA7488',
    spanishName: 'Apófisis xifoides',
    latinName: 'Processus xiphoideus',
    synonyms: ['xifoides', 'proceso xifoides'],
    region: 'torax',
    subgroup: 'Esternón',
    division: 'axial',
    boneType: 'plano',
    laterality: 'impar',
    description:
      'Prolongación inferior más pequeña del esternón, de forma variable y cartilaginosa en la juventud, que suele osificarse progresivamente a partir de los 40 años.',
    landmarks: ['Articulación xifoesternal (nivel aproximado T9–T10)', 'Ángulo infraesternal'],
    articulations: ['body-of-sternum'],
    muscleAttachments: ['Recto del abdomen', 'Línea alba', 'Diafragma (porción esternal)', 'Transverso del tórax'],
    clinicalPearl:
      'Una mala posición de las manos durante la RCP puede fracturar la apófisis xifoides y lesionar el lóbulo izquierdo del hígado o el pericardio inferior.',
  },
];

const RIGHT_RIB_FMA = ['FMA7857', 'FMA7882', 'FMA7909', 'FMA7957', 'FMA8066', 'FMA8175', 'FMA8229', 'FMA8283', 'FMA8364', 'FMA8445', 'FMA8531', 'FMA8533'];
const LEFT_RIB_FMA = ['FMA7987', 'FMA8012', 'FMA8039', 'FMA8148', 'FMA8093', 'FMA8202', 'FMA8256', 'FMA8310', 'FMA8391', 'FMA8472', 'FMA8532', 'FMA8534'];
const RIGHT_CC_FMA = ['FMA7875', 'FMA7886', 'FMA7913', 'FMA7976', 'FMA8070', 'FMA8194', 'FMA8248'];
const LEFT_CC_FMA = ['FMA8005', 'FMA8031', 'FMA8058', 'FMA8167', 'FMA8112', 'FMA8221', 'FMA8275'];
const T_WORD_LIST = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

for (const side of ['right', 'left'] as const) {
  const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
  const opp = side === 'right' ? 'left' : 'right';
  const fmas = side === 'right' ? RIGHT_RIB_FMA : LEFT_RIB_FMA;

  for (let i = 0; i < 12; i++) {
    const n = i + 1;
    const rw = RIB_WORD[i];
    const kind = n <= 7 ? 'verdadera (vertebroesternal)' : n <= 10 ? 'falsa (vertebrocondral)' : 'flotante (vertebral)';
    const arts = [`${T_WORD_LIST[i]}-thoracic-vertebra-t${n}`];
    if (n <= 7) arts.push(`${side}-${rw}-costal-cartilage`);
    else if (n <= 10) arts.push(`${side}-lower-costal-cartilages`);

    THORAX.push({
      id: `${side}-${rw}-rib`,
      fma: fmas[i],
      spanishName: `${ORD_WORD[i]} costilla ${sideFem(lat)}`,
      latinName: `Costa ${n} (${sideLatin(lat)})`,
      synonyms: [`costilla ${n}`, `${n}.ª costilla`, kind.split(' ')[0]],
      region: 'torax',
      subgroup: 'Costillas',
      division: 'axial',
      boneType: 'plano',
      laterality: lat,
      pairId: `${opp}-${rw}-rib`,
      description:
        n === 1
          ? `Costilla ${kind}, la más corta, ancha y curvada. Separa los vasos subclavios en su cara superior gracias al tubérculo del escaleno anterior (de Lisfranc).`
          : n === 2
            ? `Costilla ${kind} más fina y larga que la primera, con una tuberosidad distintiva para la inserción del músculo serrato anterior.`
            : n >= 11
              ? `Costilla ${kind} sin cuello ni tubérculo definido; su extremo anterior libre termina en la musculatura anterolateral del abdomen.`
              : `Costilla ${kind} que describe un arco oblicuo inferiormente. Forma parte del mecanismo en «asa de cubo» durante la inspiración.`,
      landmarks:
        n === 1
          ? ['Cabeza con carilla única', 'Tubérculo del músculo escaleno anterior (de Lisfranc)', 'Surcos de la vena (anterior) y arteria subclavias (posterior)']
          : n >= 11
            ? ['Cabeza con carilla única', 'Sin cuello ni tubérculo costal', 'Extremo anterior afilado y cubierto por pequeño cartílago']
            : ['Cabeza con dos hemicarillas', 'Cuello y tubérculo costal', 'Ángulo costal', 'Surco costal inferior (paquete vasculonervioso VAN intercostal)'],
      articulations: arts,
      muscleAttachments:
        n === 1
          ? ['Escaleno anterior y medio', 'Subclavio', 'Primer intercostal']
          : ['Intercostales externos, internos e íntimos', 'Serrato anterior (superiores)', 'Oblicuo externo y dorsal ancho (inferiores)'],
      clinicalPearl:
        n === 1
          ? 'Protegida por la clavícula, su fractura indica traumatismo de alta energía y obliga a descartar lesión del plexo braquial o de los vasos subclavios.'
          : n >= 5 && n <= 9
            ? 'Las costillas medias (5.ª–9.ª) son las más fracturadas. La toracocentesis siempre debe realizarse por el borde SUPERIOR de la costilla inferior para evitar el paquete VAN alojado en el surco costal.'
            : n >= 11
              ? 'Las fracturas de las costillas 11.ª y 12.ª deben alertar sobre posibles lesiones de órganos abdominales subyacentes (hígado a la derecha, bazo a la izquierda o riñones).'
              : 'Durante la inspiración, las costillas superiores se elevan en «palanca de bomba» aumentando el diámetro anteroposterior, mientras las medias e inferiores lo hacen en «asa de cubo».',
    });
  }

  const ccFmas = side === 'right' ? RIGHT_CC_FMA : LEFT_CC_FMA;
  for (let i = 0; i < 7; i++) {
    const n = i + 1;
    const rw = RIB_WORD[i];
    const arts = [`${side}-${rw}-rib`];
    if (n === 1) arts.push('manubrium-of-sternum');
    else if (n === 2) arts.push('manubrium-of-sternum', 'body-of-sternum');
    else arts.push('body-of-sternum');

    THORAX.push({
      id: `${side}-${rw}-costal-cartilage`,
      fma: ccFmas[i],
      spanishName: `${ORD_WORD[i]} cartílago costal ${sideLabel(lat)}`,
      latinName: `Cartilago costalis ${n} (${sideLatin(lat)})`,
      synonyms: [`cartílago costal ${n}`],
      region: 'torax',
      subgroup: 'Cartílagos costales',
      division: 'axial',
      boneType: 'cartilago',
      laterality: lat,
      pairId: `${opp}-${rw}-costal-cartilage`,
      description: `Barra elástica de cartílago hialino que une el extremo anterior de la ${n}.ª costilla con el esternón, otorgando flexibilidad y capacidad de expansión a la caja torácica.`,
      landmarks: ['Unión costocondral', n === 1 ? 'Sincondrosis con el manubrio' : 'Articulación esternocondral sinovial'],
      articulations: arts,
      muscleAttachments: ['Pectoral mayor', 'Intercostales internos', 'Transverso del tórax'],
      clinicalPearl:
        n === 2
          ? 'Se articula directamente a la altura del ángulo esternal (de Louis); es la referencia anatómica de superficie más confiable para identificar el 2.º espacio intercostal.'
          : 'La inflamación dolorosa de las uniones costocondrales causa costocondritis (síndrome de Tietze si presenta tumefacción), diagnóstico diferencial frecuente del dolor torácico cardíaco.',
    });
  }

  THORAX.push({
    id: `${side}-lower-costal-cartilages`,
    fma: side === 'right' ? 'BP28' : 'BP24',
    spanishName: `Arco costal inferior ${sideLabel(lat)} (8.º–10.º)`,
    latinName: `Arcus costalis (${sideLatin(lat)})`,
    synonyms: ['reborde costal', 'cartílagos costales inferiores'],
    region: 'torax',
    subgroup: 'Cartílagos costales',
    division: 'axial',
    boneType: 'cartilago',
    laterality: lat,
    pairId: `${opp}-lower-costal-cartilages`,
    description:
      'Cartílagos hialinos de las costillas falsas (8.ª, 9.ª y 10.ª) fusionados en un reborde que se une indirectamente al esternón a través del 7.º cartílago costal, formando el margen costal.',
    landmarks: ['Borde costal inferior', 'Ángulo infraesternal (junto al lado opuesto)'],
    articulations: [`${side}-eighth-rib`, `${side}-ninth-rib`, `${side}-tenth-rib`, `${side}-seventh-costal-cartilage`],
    muscleAttachments: ['Diafragma', 'Transverso del abdomen', 'Oblicuo interno y externo'],
    clinicalPearl:
      'El reborde costal sirve para palpar hígado (derecha) y bazo (izquierda) y para ubicar la vesícula biliar en el punto cístico (signo de Murphy).',
  });
}

export const AXIAL_BONES: BoneRecord[] = [...SKULL_AND_HYOID, ...VERTEBRAE, ...THORAX];
