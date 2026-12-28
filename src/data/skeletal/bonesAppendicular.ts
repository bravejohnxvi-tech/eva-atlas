import type { BoneRecord, Laterality } from './types';

function sideL(lat: Laterality): string {
  return lat === 'derecho' ? 'derecho' : 'izquierdo';
}
function sideF(lat: Laterality): string {
  return lat === 'derecho' ? 'derecha' : 'izquierda';
}
function sideLat(lat: Laterality): string {
  return lat === 'derecho' ? 'dexter' : 'sinister';
}

const UPPER_LIMB: BoneRecord[] = [];
const LOWER_LIMB: BoneRecord[] = [];

const CARPAL_SPEC: {
  key: string;
  es: string;
  la: string;
  syn: string[];
  rfma: string;
  lfma: string;
  desc: string;
  land: string[];
  musc: string[];
  pearl: string;
  arts: string[];
}[] = [
  {
    key: 'scaphoid',
    es: 'Escafoides',
    la: 'Os scaphoideum',
    syn: ['navicular de la mano'],
    rfma: 'FMA24435',
    lfma: 'FMA24436',
    desc: 'Hueso más lateral y frecuentemente lesionado de la fila proximal del carpo. Tiene forma de barquilla y puentea ambas filas carpianas.',
    land: ['Tubérculo del escafoides', 'Cintura estrecha (zona de fractura)', 'Polo proximal con irrigación retrógrada'],
    musc: ['Abductor corto del pulgar (tubérculo)', 'Retináculo flexor'],
    pearl: 'Se palpa en el piso de la tabaquera anatómica. Al recibir irrigación de forma retrógrada (desde distal a proximal), las fracturas de cintura tienen alto riesgo de necrosis avascular del polo proximal.',
    arts: ['radius', 'lunate', 'trapezium', 'trapezoid', 'capitate'],
  },
  {
    key: 'lunate',
    es: 'Semilunar',
    la: 'Os lunatum',
    syn: ['lunar'],
    rfma: 'FMA24437',
    lfma: 'FMA24438',
    desc: 'Hueso central en forma de media luna de la fila proximal del carpo que se articula directamente con el radio distal.',
    land: ['Cara articular proximal convexa', 'Cara distal cóncava para la cabeza del grande'],
    musc: ['Sin inserciones musculares directas'],
    pearl: 'Es el hueso del carpo que se luxa con mayor frecuencia (luxación palmar del semilunar), pudiendo comprimir el nervio mediano dentro del túnel carpiano.',
    arts: ['radius', 'scaphoid', 'triquetral', 'capitate', 'hamate'],
  },
  {
    key: 'triquetral',
    es: 'Piramidal',
    la: 'Os triquetrum',
    syn: ['triquetro'],
    rfma: 'FMA24439',
    lfma: 'FMA24440',
    desc: 'Hueso medial de la fila proximal del carpo, en forma de pirámide, situado distal al disco articular cubital.',
    land: ['Carilla ovalada palmar para el pisiforme'],
    musc: ['Sin inserciones musculares directas'],
    pearl: 'Es el segundo hueso carpiano más fracturado (habitualmente por avulsión dorsal tras hiperextensión forzada).',
    arts: ['lunate', 'pisiform', 'hamate'],
  },
  {
    key: 'pisiform',
    es: 'Pisiforme',
    la: 'Os pisiforme',
    syn: ['hueso en guisante'],
    rfma: 'FMA24441',
    lfma: 'FMA24442',
    desc: 'Pequeño hueso sesamoideo en forma de guisante ubicado en el plano palmar sobre el piramidal, dentro del tendón del flexor cubital del carpo.',
    land: ['Forma el límite medial del túnel carpiano y del canal de Guyon'],
    musc: ['Flexor cubital del carpo', 'Abductor del meñique', 'Retináculo flexor'],
    pearl: 'Sirve como punto de referencia para localizar el canal cubital (de Guyon), donde transcurren el nervio y la arteria cubitales.',
    arts: ['triquetral'],
  },
  {
    key: 'trapezium',
    es: 'Trapecio',
    la: 'Os trapezium',
    syn: ['multangular mayor'],
    rfma: 'FMA24443',
    lfma: 'FMA24444',
    desc: 'Hueso más lateral de la fila distal del carpo. Posee una carilla en silla de montar que permite la oposición del pulgar.',
    land: ['Tubérculo del trapecio', 'Surco para el tendón del flexor radial del carpo', 'Superficie en silla de montar'],
    musc: ['Oponente del pulgar', 'Abductor corto del pulgar', 'Flexor corto del pulgar'],
    pearl: 'La artrosis de la articulación trapeciometacarpiana (rizartrosis) produce dolor en la base del pulgar y pérdida de la pinza.',
    arts: ['scaphoid', 'trapezoid', 'first-metacarpal-bone', 'second-metacarpal-bone'],
  },
  {
    key: 'trapezoid',
    es: 'Trapezoide',
    la: 'Os trapezoideum',
    syn: ['multangular menor'],
    rfma: 'FMA23725',
    lfma: 'FMA24445',
    desc: 'Pequeño hueso en forma de cuña situado entre el trapecio y el grande en la fila distal del carpo.',
    land: ['Base dorsal más ancha que la cara palmar'],
    musc: ['Flexor corto del pulgar (parte profunda)', 'Aductor del pulgar (fibras)'],
    pearl: 'Gracias a su estabilidad ligamentosa profunda entre los metacarpianos y el carpo, rara vez se fractura de manera aislada.',
    arts: ['scaphoid', 'trapezium', 'capitate', 'second-metacarpal-bone'],
  },
  {
    key: 'capitate',
    es: 'Grande',
    la: 'Os capitatum',
    syn: ['hueso grande', 'capitato'],
    rfma: 'FMA24446',
    lfma: 'FMA24447',
    desc: 'Es el hueso más voluminoso del carpo y ocupa la posición central de la fila distal, alineado con el tercer metacarpiano.',
    land: ['Cabeza proximal redondeada', 'Cuello y cuerpo cuadrangular'],
    musc: ['Aductor del pulgar (cabeza oblicua)', 'Flexor corto del pulgar'],
    pearl: 'Es el primero de los huesos del carpo en osificarse (alrededor de los 1–3 meses de vida), útil para estimar la edad ósea en radiografías pediátricas.',
    arts: ['scaphoid', 'lunate', 'trapezoid', 'hamate', 'second-metacarpal-bone', 'third-metacarpal-bone', 'fourth-metacarpal-bone'],
  },
  {
    key: 'hamate',
    es: 'Ganchoso',
    la: 'Os hamatum',
    syn: ['hamato', 'unciforme'],
    rfma: 'FMA24448',
    lfma: 'FMA24449',
    desc: 'Hueso medial de la fila distal del carpo distinguido por una saliente palmar curva llamada gancho del ganchoso.',
    land: ['Gancho del ganchoso (hamulus ossis hamati)'],
    musc: ['Flexor corto del meñique', 'Oponente del meñique', 'Retináculo flexor'],
    pearl: 'Las fracturas del gancho (frecuentes en deportes de raqueta o bate) pueden lesionar la rama profunda del nervio cubital dentro del canal de Guyon.',
    arts: ['lunate', 'triquetral', 'capitate', 'fourth-metacarpal-bone', 'fifth-metacarpal-bone'],
  },
];

const FINGERS = [
  { key: 'thumb', es: 'pulgar (1.º)', la: 'pollicis', mc: 'first', hasMid: false },
  { key: 'index-finger', es: 'índice (2.º)', la: 'indicis', mc: 'second', hasMid: true },
  { key: 'middle-finger', es: 'medio (3.º)', la: 'medii', mc: 'third', hasMid: true },
  { key: 'ring-finger', es: 'anular (4.º)', la: 'anularis', mc: 'fourth', hasMid: true },
  { key: 'little-finger', es: 'meñique (5.º)', la: 'minimi', mc: 'fifth', hasMid: true },
];

const R_MC_FMA = ['FMA24464', 'FMA24466', 'FMA24468', 'FMA24470', 'FMA24472'];
const L_MC_FMA = ['FMA24465', 'FMA24467', 'FMA24469', 'FMA24471', 'FMA24473'];
const R_PP_FMA = ['FMA24450', 'FMA24451', 'FMA24452', 'FMA24453', 'FMA24454'];
const L_PP_FMA = ['FMA65470', 'FMA71915', 'FMA71908', 'FMA71916', 'FMA66791'];
const R_MP_FMA = ['FMA24455', 'FMA24456', 'FMA24457', 'FMA24458'];
const L_MP_FMA = ['FMA23938', 'FMA23940', 'FMA23942', 'FMA23944'];
const R_DP_FMA = ['FMA24459', 'FMA24460', 'FMA24461', 'FMA24462', 'FMA24463'];
const L_DP_FMA = ['FMA23951', 'FMA23953', 'FMA23955', 'FMA23957', 'FMA23959'];

const MC_CARPAL_ARTS: Record<number, string[]> = {
  0: ['trapezium'],
  1: ['trapezium', 'trapezoid', 'capitate'],
  2: ['capitate'],
  3: ['capitate', 'hamate'],
  4: ['hamate'],
};

for (const side of ['right', 'left'] as const) {
  const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
  const opp = side === 'right' ? 'left' : 'right';

  UPPER_LIMB.push(
    {
      id: `${side}-clavicle`,
      fma: side === 'right' ? 'FMA13322' : 'FMA13323',
      spanishName: `Clavícula ${sideF(lat)}`,
      latinName: `Clavicula (${sideLat(lat)})`,
      synonyms: ['clavícula'],
      region: 'miembro-superior',
      subgroup: 'Cintura escapular',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-clavicle`,
      description:
        'Hueso largo dispuesto horizontalmente en forma de «S» itálica que conecta el esqueleto axial (esternón) con el apendicular (escápula). Carece de cavidad medular y es el primero en iniciar su osificación.',
      landmarks: ['Extremidad esternal (medial)', 'Extremidad acromial plana (lateral)', 'Tubérculo conoideo y línea trapezoidea (lig. coracoclaviculares)', 'Surco del músculo subclavio'],
      articulations: ['manubrium-of-sternum', `${side}-scapula`],
      muscleAttachments: ['Esternocleidomastoideo', 'Trapecio', 'Deltoides', 'Pectoral mayor', 'Subclavio'],
      clinicalPearl:
        'El hueso que se fractura con mayor frecuencia en el cuerpo humano, habitualmente en la unión del tercio medio con el lateral (punto más débil). El fragmento medial se eleva por tracción del ECM.',
    },
    {
      id: `${side}-scapula`,
      fma: side === 'right' ? 'FMA13395' : 'FMA13396',
      spanishName: `Escápula ${sideF(lat)}`,
      latinName: `Scapula (${sideLat(lat)})`,
      synonyms: ['omóplato', 'paletilla'],
      region: 'miembro-superior',
      subgroup: 'Cintura escapular',
      division: 'apendicular',
      boneType: 'plano',
      laterality: lat,
      pairId: `${opp}-scapula`,
      description:
        'Hueso plano y triangular apoyado sobre la pared posterolateral del tórax (costillas 2.ª a 7.ª). Proporciona gran movilidad a la cintura escapular mediante la articulación glenohumeral.',
      landmarks: ['Espina de la escápula y acromion', 'Fosas supraespinosa, infraespinosa y subescapular', 'Cavidad glenoidea y tubérculos supra/infraglenoideos', 'Apófisis coracoides', 'Escotadura de la escápula (nervio supraescapular)'],
      articulations: [`${side}-clavicle`, `${side}-humerus`],
      muscleAttachments: ['Manguito rotador (supraespinoso, infraespinoso, redondo menor, subescapular)', 'Deltoides', 'Trapecio', 'Serrato anterior', 'Bíceps braquial', 'Tríceps (cabeza larga)'],
      clinicalPearl:
        'La lesión del nervio torácico largo paraliza el músculo serrato anterior produciendo la «escápula alada», evidente al empujar una pared con los brazos extendidos.',
    },
    {
      id: `${side}-humerus`,
      fma: side === 'right' ? 'FMA23130' : 'FMA23131',
      spanishName: `Húmero ${sideL(lat)}`,
      latinName: `Humerus (${sideLat(lat)})`,
      synonyms: ['hueso del brazo'],
      region: 'miembro-superior',
      subgroup: 'Brazo',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-humerus`,
      description:
        'Hueso más largo y voluminoso del miembro superior. Se articula proximalmente con la cavidad glenoidea (hombro) y distalmente con radio y cúbito (codo).',
      landmarks: ['Cabeza, cuello anatómico y cuello quirúrgico', 'Tubérculos mayor (troquíter) y menor (troquín)', 'Surco intertubercular y tuberosidad deltoidea', 'Surco del nervio radial (canal de torsión)', 'Tróclea, capítulo, epicóndilos medial y lateral, fosa olecraniana'],
      articulations: [`${side}-scapula`, `${side}-radius`, `${side}-ulna`],
      muscleAttachments: ['Supraespinoso', 'Pectoral mayor', 'Dorsal ancho', 'Deltoides', 'Coracobraquial', 'Braquial', 'Tríceps (cabezas lateral y medial)', 'Flexores y extensores del antebrazo'],
      clinicalPearl:
        'Regla clásica de examen ARM (de proximal a distal): fractura del cuello quirúrgico → nervio Axilar; diáfisis (canal de torsión) → nervio Radial (mano péndula); epicóndilo medial o supracondílea → nervio Mediano o Cubital.',
    },
    {
      id: `${side}-radius`,
      fma: side === 'right' ? 'FMA23464' : 'FMA23465',
      spanishName: `Radio ${sideL(lat)}`,
      latinName: `Radius (${sideLat(lat)})`,
      synonyms: ['hueso lateral del antebrazo'],
      region: 'miembro-superior',
      subgroup: 'Antebrazo',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-radius`,
      description:
        'Hueso lateral del antebrazo en posición anatómica. Es más estrecho proximalmente y más ancho distalmente, donde constituye la principal superficie articular de la muñeca.',
      landmarks: ['Cabeza radial y cuello', 'Tuberosidad radial (bíceps braquial)', 'Borde interóseo', 'Apófisis estiloides radial', 'Tubérculo dorsal (de Lister)'],
      articulations: [`${side}-humerus`, `${side}-ulna`, `${side}-scaphoid`, `${side}-lunate`],
      muscleAttachments: ['Bíceps braquial', 'Supinador', 'Pronador redondo y cuadrado', 'Braquiorradial', 'Flexor largo del pulgar'],
      clinicalPearl:
        'La fractura de Colles (radio distal con desplazamiento dorsal en «dorso de tenedor») es muy común en caídas sobre la mano extendida. La subluxación de la cabeza radial en niños produce «codo de niñera».',
    },
    {
      id: `${side}-ulna`,
      fma: side === 'right' ? 'FMA23467' : 'FMA23468',
      spanishName: `Cúbito ${sideL(lat)} (Ulna)`,
      latinName: `Ulna (${sideLat(lat)})`,
      synonyms: ['ulna', 'cúbito', 'hueso medial del antebrazo'],
      region: 'miembro-superior',
      subgroup: 'Antebrazo',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-ulna`,
      description:
        'Hueso medial y estabilizador del antebrazo. Es más voluminoso en el codo, donde su escotadura troclear abraza la tróclea humeral, y se afina distalmente hacia la muñeca.',
      landmarks: ['Olécranon (punta del codo)', 'Apófisis coronoides y tuberosidad cubital', 'Escotaduras troclear y radial', 'Cabeza distal y apófisis estiloides cubital'],
      articulations: [`${side}-humerus`, `${side}-radius`],
      muscleAttachments: ['Tríceps braquial (olécranon)', 'Braquial', 'Ancóneo', 'Flexor y extensor cubitales del carpo', 'Pronador cuadrado'],
      clinicalPearl:
        'La fractura aislada de la diáfisis cubital por golpe directo al protegerse («fractura de bastonazo») o la luxación proximal radial asociada (fractura-luxación de Monteggia) exigen evaluar siempre ambas articulaciones radiocubitales.',
    }
  );

  for (const c of CARPAL_SPEC) {
    UPPER_LIMB.push({
      id: `${side}-${c.key}`,
      fma: side === 'right' ? c.rfma : c.lfma,
      spanishName: `${c.es} ${sideL(lat)}`,
      latinName: `${c.la} (${sideLat(lat)})`,
      synonyms: c.syn,
      region: 'miembro-superior',
      subgroup: 'Carpo',
      division: 'apendicular',
      boneType: 'corto',
      laterality: lat,
      pairId: `${opp}-${c.key}`,
      description: c.desc,
      landmarks: c.land,
      articulations: c.arts.map((a) => `${side}-${a}`),
      muscleAttachments: c.musc,
      clinicalPearl: c.pearl,
    });
  }

  for (let i = 0; i < 5; i++) {
    const f = FINGERS[i];
    const mcNum = i + 1;
    const mcArts = [
      ...MC_CARPAL_ARTS[i].map((k) => `${side}-${k}`),
      `${side}-${f.key}-proximal-phalanx`,
    ];
    UPPER_LIMB.push({
      id: `${side}-${f.mc}-metacarpal-bone`,
      fma: side === 'right' ? R_MC_FMA[i] : L_MC_FMA[i],
      spanishName: `${mcNum}.er metacarpiano ${sideL(lat)}`,
      latinName: `Os metacarpi ${mcNum} (${sideLat(lat)})`,
      synonyms: [`metacarpiano ${mcNum}`, `MC${mcNum}`],
      region: 'miembro-superior',
      subgroup: 'Metacarpo',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-${f.mc}-metacarpal-bone`,
      description: `Hueso largo en miniatura que forma el esqueleto de la palma correspondiente al dedo ${f.es}. Presenta base proximal, cuerpo y cabeza distal (nudillo).`,
      landmarks: ['Base articular carpometacarpiana', 'Diáfisis ligeramente cóncava palmarmente', 'Cabeza esférica distal (nudillo)'],
      articulations: mcArts,
      muscleAttachments: ['Interóseos palmares y dorsales', ...(mcNum === 1 ? ['Oponente del pulgar', 'Abductor largo del pulgar'] : mcNum === 5 ? ['Oponente del meñique', 'Extensor cubital del carpo'] : ['Flexores/extensores radiales del carpo'])],
      clinicalPearl:
        mcNum === 5
          ? 'La fractura del cuello del 5.º metacarpiano es la «fractura del boxeador», muy frecuente tras impactar el puño cerrado contra una superficie dura.'
          : mcNum === 1
            ? 'La fractura intraarticular de la base del 1.er metacarpiano se denomina fractura de Bennett (en 2 fragmentos) o Rolando (conminuta).'
            : 'Las fracturas metacarpianas con rotación anormal deben corregirse para evitar el «tijereo» de los dedos al cerrar la mano.',
    });

    const ppArts = [`${side}-${f.mc}-metacarpal-bone`, f.hasMid ? `${side}-${f.key}-middle-phalanx` : `${side}-${f.key}-distal-phalanx`];
    UPPER_LIMB.push({
      id: `${side}-${f.key}-proximal-phalanx`,
      fma: side === 'right' ? R_PP_FMA[i] : L_PP_FMA[i],
      spanishName: `Falange proximal del ${f.es} ${sideL(lat)}`,
      latinName: `Phalanx proximalis ${f.la} (${sideLat(lat)})`,
      synonyms: [`falange proximal ${mcNum}`, 'F1 mano'],
      region: 'miembro-superior',
      subgroup: 'Falanges de la mano',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-${f.key}-proximal-phalanx`,
      description: `Primera falange del dedo ${f.es}. Se articula proximalmente con la cabeza del metacarpiano formando la articulación metacarpofalángica.`,
      landmarks: ['Base cóncava proximal', 'Cuerpo semicilíndrico', 'Tróclea o cabeza distal'],
      articulations: ppArts,
      muscleAttachments: ['Lumbricales e interóseos (aparato extensor)', ...(mcNum === 1 ? ['Abductor corto y flexor corto del pulgar', 'Aductor del pulgar'] : ['Vaina fibrosa de los tendones flexores'])],
      clinicalPearl: 'La cápsula articular de las MCF se tensa en flexión; por eso las férulas de mano inmovilizan las MCF en 70–90° de flexión para prevenir rigidez.',
    });

    if (f.hasMid) {
      const mIdx = i - 1;
      UPPER_LIMB.push({
        id: `${side}-${f.key}-middle-phalanx`,
        fma: side === 'right' ? R_MP_FMA[mIdx] : L_MP_FMA[mIdx],
        spanishName: `Falange media del ${f.es} ${sideL(lat)}`,
        latinName: `Phalanx media ${f.la} (${sideLat(lat)})`,
        synonyms: [`falange media ${mcNum}`, 'F2 mano'],
        region: 'miembro-superior',
        subgroup: 'Falanges de la mano',
        division: 'apendicular',
        boneType: 'largo',
        laterality: lat,
        pairId: `${opp}-${f.key}-middle-phalanx`,
        description: `Segmento intermedio del dedo ${f.es} (ausente en el pulgar). Recibe el tendón del flexor superficial de los dedos.`,
        landmarks: ['Base con doble cavidad glenoidea', 'Cuerpo corto', 'Tróclea distal'],
        articulations: [`${side}-${f.key}-proximal-phalanx`, `${side}-${f.key}-distal-phalanx`],
        muscleAttachments: ['Flexor superficial de los dedos (se bifurca en el quiasma de Camper)', 'Banda central del extensor'],
        clinicalPearl: 'La rotura de la banda central del aparato extensor sobre la base de la falange media produce la deformidad «en ojal» (boutonnière).',
      });
    }

    UPPER_LIMB.push({
      id: `${side}-${f.key}-distal-phalanx`,
      fma: side === 'right' ? R_DP_FMA[i] : L_DP_FMA[i],
      spanishName: `Falange distal del ${f.es} ${sideL(lat)}`,
      latinName: `Phalanx distalis ${f.la} (${sideLat(lat)})`,
      synonyms: [`falange distal ${mcNum}`, 'F3 mano', 'ungueal'],
      region: 'miembro-superior',
      subgroup: 'Falanges de la mano',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-${f.key}-distal-phalanx`,
      description: `Falange terminal del dedo ${f.es}. Presenta una expansión plana en herradura (tuberosidad ungueal) que sostiene la uña y la almohadilla sensitiva del pulpejo.`,
      landmarks: ['Base articular', 'Tuberosidad de la falange distal'],
      articulations: [f.hasMid ? `${side}-${f.key}-middle-phalanx` : `${side}-${f.key}-proximal-phalanx`],
      muscleAttachments: [mcNum === 1 ? 'Flexor largo y extensor largo del pulgar' : 'Flexor profundo de los dedos y banda terminal del extensor'],
      clinicalPearl: 'La avulsión del tendón extensor terminal en el dorso de la base origina el «dedo en martillo»; la avulsión del flexor profundo origina el «dedo en jersey».',
    });
  }
}

// ===== PELVIS & LOWER LIMB (64 structures) =====
const TARSAL_SPEC: {
  key: string;
  es: string;
  la: string;
  syn: string[];
  rfma: string;
  lfma: string;
  desc: string;
  land: string[];
  musc: string[];
  pearl: string;
  arts: string[];
}[] = [
  {
    key: 'talus',
    es: 'Astrágalo',
    la: 'Talus',
    syn: ['talo'],
    rfma: 'FMA24482',
    lfma: 'FMA24483',
    desc: 'Hueso superior del tarso que forma la mortaja del tobillo con tibia y peroné. Recibe todo el peso corporal y lo distribuye hacia atrás (calcáneo) y adelante (navicular). No tiene inserciones musculares.',
    land: ['Tróclea del astrágalo', 'Cuello y cabeza', 'Carillas calcáneas (articulación subastragalina)'],
    musc: ['Ninguna inserción muscular directa (solo ligamentos y cápsulas)'],
    pearl: 'Al estar cubierto en gran parte por cartílago articular y carecer de inserciones musculares, las fracturas del cuello del astrágalo (Hawkins) presentan alto riesgo de osteonecrosis.',
    arts: ['tibia', 'fibula', 'calcaneus', 'navicular'],
  },
  {
    key: 'calcaneus',
    es: 'Calcáneo',
    la: 'Calcaneus',
    syn: ['hueso del talón'],
    rfma: 'FMA24497',
    lfma: 'FMA24498',
    desc: 'El hueso más grande y resistente del tarso; forma la prominencia del talón y transmite gran parte del peso corporal al suelo.',
    land: ['Tuberosidad del calcáneo', 'Sustentáculo del astrágalo (sustentaculum tali)', 'Tróclea peronea', 'Seno del tarso'],
    musc: ['Tríceps sural (tendón calcáneo de Aquiles)', 'Plantar', 'Fascia plantar y músculos intrínsecos plantares'],
    pearl: 'Las caídas de pie desde altura provocan fracturas por aplastamiento del calcáneo (disminución del ángulo de Böhler).',
    arts: ['talus', 'cuboid'],
  },
  {
    key: 'navicular',
    es: 'Navicular del pie',
    la: 'Os naviculare',
    syn: ['escafoides tarsiano'],
    rfma: 'FMA24500',
    lfma: 'FMA24501',
    desc: 'Hueso aplanado en forma de bote situado en el lado medial del pie entre la cabeza del astrágalo y las tres cuñas. Es la clave del arco longitudinal medial.',
    land: ['Tuberosidad del navicular (inserción tibial posterior)', 'Cara proximal cóncava y tres carillas distales'],
    musc: ['Tibial posterior (principal sostén del arco medial)'],
    pearl: 'La disfunción del tendón tibial posterior que tracciona de la tuberosidad navicular conduce progresivamente al pie plano adquirido del adulto.',
    arts: ['talus', 'medial-cuneiform', 'intermediate-cuneiform', 'lateral-cuneiform'],
  },
  {
    key: 'cuboid',
    es: 'Cuboides',
    la: 'Os cuboideum',
    syn: ['hueso cuboides'],
    rfma: 'FMA24528',
    lfma: 'FMA24529',
    desc: 'Hueso lateral del tarso anterior que articula atrás con el calcáneo y adelante con los metatarsianos 4.º y 5.º.',
    land: ['Surco para el tendón del fibular (peroneo) largo', 'Tuberosidad del cuboides'],
    musc: ['Tibial posterior (fibras)', 'Flexor corto del hallux'],
    pearl: 'Forma el pilar clave del arco longitudinal lateral del pie y actúa como polea para el tendón del peroneo largo.',
    arts: ['calcaneus', 'lateral-cuneiform', 'fourth-metatarsal-bone', 'fifth-metatarsal-bone'],
  },
  {
    key: 'medial-cuneiform',
    es: 'Cuneiforme medial',
    la: 'Os cuneiforme mediale',
    syn: ['primera cuña'],
    rfma: 'FMA24521',
    lfma: 'FMA24522',
    desc: 'La mayor de las tres cuñas tarsianas; se ubica en el borde medial entre el navicular y el 1.er metatarsiano.',
    land: ['Base plantar ancha y vértice dorsal'],
    musc: ['Tibial anterior', 'Fibular (peroneo) largo', 'Tibial posterior'],
    pearl: 'Junto con el 1.er y 2.º metatarsianos y el cuneiforme intermedio conforma el complejo estabilizador de la articulación de Lisfranc.',
    arts: ['navicular', 'intermediate-cuneiform', 'first-metatarsal-bone', 'second-metatarsal-bone'],
  },
  {
    key: 'intermediate-cuneiform',
    es: 'Cuneiforme intermedio',
    la: 'Os cuneiforme intermedium',
    syn: ['segunda cuña'],
    rfma: 'FMA24523',
    lfma: 'FMA24524',
    desc: 'La más pequeña de las tres cuñas; forma un hueco empotrado para encajar la base del 2.º metatarsiano.',
    land: ['Forma de cuña con base dorsal'],
    musc: ['Tibial posterior (expansiones)'],
    pearl: 'La base del 2.º metatarsiano encajada entre las cuñas medial y lateral actúa como piedra angular de la articulación tarsometatarsiana (Lisfranc).',
    arts: ['navicular', 'medial-cuneiform', 'lateral-cuneiform', 'second-metatarsal-bone'],
  },
  {
    key: 'lateral-cuneiform',
    es: 'Cuneiforme lateral',
    la: 'Os cuneiforme laterale',
    syn: ['tercera cuña'],
    rfma: 'FMA24525',
    lfma: 'FMA24526',
    desc: 'Cuña situada entre el cuneiforme intermedio y el cuboides, articulada distalmente con el 3.er metatarsiano.',
    land: ['Base dorsal y carillas lateral (cuboides) y medial'],
    musc: ['Tibial posterior', 'Flexor corto del hallux'],
    pearl: 'Las lesiones del ligamento de Lisfranc suelen requerir radiografías en carga para detectar sutiles desplazamientos entre el 2.º metatarsiano y el cuneiforme medial.',
    arts: ['navicular', 'intermediate-cuneiform', 'cuboid', 'second-metatarsal-bone', 'third-metatarsal-bone'],
  },
];

const TOES = [
  { key: 'big-toe', es: 'hallux (1.º)', la: 'hallucis', mt: 'first', hasMid: false },
  { key: 'second-toe', es: '2.º dedo del pie', la: 'digiti II', mt: 'second', hasMid: true },
  { key: 'third-toe', es: '3.er dedo del pie', la: 'digiti III', mt: 'third', hasMid: true },
  { key: 'fourth-toe', es: '4.º dedo del pie', la: 'digiti IV', mt: 'fourth', hasMid: true },
  { key: 'little-toe', es: '5.º dedo del pie', la: 'digiti V', mt: 'fifth', hasMid: true },
];

const R_MT_FMA = ['FMA24507', 'FMA24509', 'FMA24511', 'FMA24513', 'FMA24515'];
const L_MT_FMA = ['FMA24508', 'FMA24510', 'FMA24512', 'FMA24514', 'FMA24516'];
const R_TPP_FMA = ['FMA43253', 'FMA32634', 'FMA32636', 'FMA32638', 'FMA32640'];
const L_TPP_FMA = ['FMA43254', 'FMA32635', 'FMA32637', 'FMA32639', 'FMA32641'];
const R_TMP_FMA = ['FMA32642', 'FMA32644', 'FMA32646', 'FMA230986'];
const L_TMP_FMA = ['FMA32643', 'FMA32645', 'FMA32647', 'FMA230988'];
const R_TDP_FMA = ['FMA32650', 'FMA32652', 'FMA32654', 'FMA32656', 'FMA32658'];
const L_TDP_FMA = ['FMA32651', 'FMA32653', 'FMA32655', 'FMA32657', 'FMA32659'];

const MT_TARSAL_ARTS: Record<number, string[]> = {
  0: ['medial-cuneiform'],
  1: ['medial-cuneiform', 'intermediate-cuneiform', 'lateral-cuneiform'],
  2: ['lateral-cuneiform'],
  3: ['cuboid'],
  4: ['cuboid'],
};

for (const side of ['right', 'left'] as const) {
  const lat: Laterality = side === 'right' ? 'derecho' : 'izquierdo';
  const opp = side === 'right' ? 'left' : 'right';

  LOWER_LIMB.push(
    {
      id: `${side}-hip-bone`,
      fma: side === 'right' ? 'FMA16586' : 'FMA16587',
      spanishName: `Hueso coxal ${sideL(lat)}`,
      latinName: `Os coxae (${sideLat(lat)})`,
      synonyms: ['hueso ilíaco', 'pelvis lateral', 'coxal'],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Cintura pélvica',
      division: 'apendicular',
      boneType: 'plano',
      laterality: lat,
      pairId: `${opp}-hip-bone`,
      description:
        'Gran hueso plano formado por la fusión del ilion, el isquion y el pubis en el acetábulo (alrededor de los 15–17 años). Forma las paredes laterales y anterior de la pelvis ósea.',
      landmarks: ['Cresta ilíaca y espinas ilíacas (EIAS, EIAI, EIPS)', 'Acetábulo y escotadura acetabular', 'Escotaduras ciáticas mayor y menor, espina ciática', 'Tuberosidad isquiática', 'Agujero obturado y rama/cuerpo del pubis'],
      articulations: ['sacrum', `${opp}-hip-bone`, `${side}-femur`],
      muscleAttachments: ['Glúteos mayor, medio y menor', 'Ilíaco', 'Pectíneo y aductores', 'Recto femoral y sartorio', 'Isquiotibiales', 'Oblicuos abdominales'],
      clinicalPearl:
        'La EIAS es un reparo clave para el ligamento inguinal y la medición de longitud de miembros inferiores. La tuberosidad isquiática soporta el peso en sedestación; la espina ciática sirve de referencia obstétrica (plano de Hodge III).',
    },
    {
      id: `${side}-femur`,
      fma: side === 'right' ? 'FMA24474' : 'FMA24475',
      spanishName: `Fémur ${sideL(lat)}`,
      latinName: `Femur (${sideLat(lat)})`,
      synonyms: ['hueso del muslo'],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Muslo y rodilla',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-femur`,
      description:
        'El hueso más largo, pesado y resistente del cuerpo humano. Transmite el peso desde el acetábulo hacia la tibia formando el ángulo de inclinación (~126°) en el cuello femoral.',
      landmarks: ['Cabeza (fosita del ligamento redondo) y cuello femoral', 'Trocánter mayor y trocánter menor', 'Línea intertrocantérica y cresta intertrocantérica', 'Línea áspera posterior', 'Cóndilos y epicóndilos medial y lateral, tubérculo del aductor'],
      articulations: [`${side}-hip-bone`, `${side}-patella`, `${side}-tibia`],
      muscleAttachments: ['Iliopsoas (trocánter menor)', 'Glúteos medio y menor (trocánter mayor)', 'Cuádriceps (vastos)', 'Aductores', 'Gastrocnemio y poplíteo'],
      clinicalPearl:
        'Las fracturas intracapsulares del cuello femoral lesionan las arterias retinaculares (ramas de la circunfleja femoral medial), con alto riesgo de necrosis avascular de la cabeza femoral. Típico acortamiento y rotación externa del miembro.',
    },
    {
      id: `${side}-patella`,
      fma: side === 'right' ? 'FMA24486' : 'FMA24487',
      spanishName: `Rótula ${sideF(lat)} (Patela)`,
      latinName: `Patella (${sideLat(lat)})`,
      synonyms: ['patela', 'rótula'],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Muslo y rodilla',
      division: 'apendicular',
      boneType: 'sesamoideo',
      laterality: lat,
      pairId: `${opp}-patella`,
      description:
        'El hueso sesamoideo más grande del cuerpo, desarrollado dentro del tendón del cuádriceps femoral. Aumenta la ventaja mecánica (brazo de palanca) para la extensión de la rodilla.',
      landmarks: ['Base superior', 'Vértice inferior (ligamento rotuliano)', 'Carillas articulares posteriores medial y lateral'],
      articulations: [`${side}-femur`],
      muscleAttachments: ['Cuádriceps femoral (base y bordes)', 'Ligamento rotuliano hacia la tuberosidad tibial'],
      clinicalPearl:
        'La luxación rotuliana ocurre casi siempre lateralmente por tracción del vector del cuádriceps (ángulo Q elevado) y debilidad del vasto medial oblicuo.',
    },
    {
      id: `${side}-tibia`,
      fma: side === 'right' ? 'FMA24477' : 'FMA24478',
      spanishName: `Tibia ${sideF(lat)}`,
      latinName: `Tibia (${sideLat(lat)})`,
      synonyms: ['espinilla'],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Pierna',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-tibia`,
      description:
        'Hueso medial y principal soporte de carga de la pierna. Su meseta proximal articula con el fémur mediante los meniscos y su extremo distal forma el maléolo medial del tobillo.',
      landmarks: ['Cóndilos medial y lateral (platillos tibiales)', 'Eminencia intercondílea (inserción LCA/LCP)', 'Tuberosidad de la tibia', 'Borde anterior subcutáneo («espinilla») y línea del sóleo', 'Maléolo medial'],
      articulations: [`${side}-femur`, `${side}-fibula`, `${side}-talus`],
      muscleAttachments: ['Ligamento rotuliano (tuberosidad)', 'Pata de ganso (sartorio, grácil, semitendinoso)', 'Tibial anterior', 'Sóleo y poplíteo'],
      clinicalPearl:
        'Por tener una cara anteromedial subcutánea con escasa vascularización distal, las fracturas del tercio inferior de la tibia son las fracturas abiertas y de consolidación retardada más frecuentes.',
    },
    {
      id: `${side}-fibula`,
      fma: side === 'right' ? 'FMA24480' : 'FMA24481',
      spanishName: `Peroné ${sideL(lat)} (Fíbula)`,
      latinName: `Fibula (${sideLat(lat)})`,
      synonyms: ['fíbula', 'peroné'],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Pierna',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-fibula`,
      description:
        'Hueso lateral y delgado de la pierna que apenas soporta peso corporal, pero actúa como inserción muscular esencial y forma el maléolo lateral que estabiliza la mortaja tibioperoneo-astragalina.',
      landmarks: ['Cabeza y cuello del peroné', 'Borde interóseo', 'Maléolo lateral (más distal y posterior que el medial)'],
      articulations: [`${side}-tibia`, `${side}-talus`],
      muscleAttachments: ['Bíceps femoral (cabeza)', 'Fibulares (peroneos) largo, corto y tercero', 'Extensor largo de los dedos', 'Sóleo'],
      clinicalPearl:
        'El nervio fibular (peroneo) común rodea superficialmente el cuello del peroné. Una fractura o compresión en esa zona causa «pie caído» (pérdida de dorsiflexión y eversión).',
    }
  );

  for (const t of TARSAL_SPEC) {
    LOWER_LIMB.push({
      id: `${side}-${t.key}`,
      fma: side === 'right' ? t.rfma : t.lfma,
      spanishName: `${t.es} ${sideL(lat)}`,
      latinName: `${t.la} (${sideLat(lat)})`,
      synonyms: t.syn,
      region: 'pelvis-miembro-inferior',
      subgroup: 'Tarso',
      division: 'apendicular',
      boneType: 'corto',
      laterality: lat,
      pairId: `${opp}-${t.key}`,
      description: t.desc,
      landmarks: t.land,
      articulations: t.arts.map((a) => `${side}-${a}`),
      muscleAttachments: t.musc,
      clinicalPearl: t.pearl,
    });
  }

  for (let i = 0; i < 5; i++) {
    const toe = TOES[i];
    const mtNum = i + 1;
    const mtArts = [
      ...MT_TARSAL_ARTS[i].map((k) => `${side}-${k}`),
      `${side}-${toe.key}-proximal-phalanx`,
      ...(mtNum === 1 ? [`${side}-sesamoid-bones-of-the-foot`] : []),
    ];
    LOWER_LIMB.push({
      id: `${side}-${toe.mt}-metatarsal-bone`,
      fma: side === 'right' ? R_MT_FMA[i] : L_MT_FMA[i],
      spanishName: `${mtNum}.er metatarsiano ${sideL(lat)}`,
      latinName: `Os metatarsi ${mtNum} (${sideLat(lat)})`,
      synonyms: [`metatarsiano ${mtNum}`, `MTT${mtNum}`],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Metatarso',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-${toe.mt}-metatarsal-bone`,
      description: `Hueso largo del antepié correspondiente al ${toe.es}. El conjunto metatarsiano forma el arco transverso anterior y apoya las cabezas distales durante el despegue de la marcha.`,
      landmarks: ['Base proximal tarsometatarsiana', 'Cuerpo (diáfisis)', 'Cabeza distal', ...(mtNum === 5 ? ['Tuberosidad (apófisis estiloides) del 5.º MTT'] : [])],
      articulations: mtArts,
      muscleAttachments: mtNum === 1 ? ['Tibial anterior', 'Fibular (peroneo) largo'] : mtNum === 5 ? ['Fibular (peroneo) corto y tercero'] : ['Interóseos plantares y dorsales'],
      clinicalPearl:
        mtNum === 5
          ? 'La base del 5.º metatarsiano presenta la fractura por avulsión de la tuberosidad (zona 1) y la fractura de Jones (unión metafisodiafisaria, zona 2), con mayor riesgo de no unión.'
          : mtNum === 2 || mtNum === 3
            ? 'Las fracturas por estrés («fractura del marchador») son típicas del 2.º y 3.er metatarsiano tras marchas o carreras prolongadas.'
            : 'La desviación lateral del hallux respecto al 1.er metatarsiano define el hallux valgus (juanete).',
    });

    LOWER_LIMB.push({
      id: `${side}-${toe.key}-proximal-phalanx`,
      fma: side === 'right' ? R_TPP_FMA[i] : L_TPP_FMA[i],
      spanishName: `Falange proximal del ${toe.es} ${sideL(lat)}`,
      latinName: `Phalanx proximalis ${toe.la} (${sideLat(lat)})`,
      synonyms: [`falange proximal pie ${mtNum}`],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Falanges del pie',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-${toe.key}-proximal-phalanx`,
      description: `Primera falange del ${toe.es}, articulada con la cabeza del metatarsiano en la articulación metatarsofalángica.`,
      landmarks: ['Base proximal', 'Cuerpo corto', 'Tróclea distal'],
      articulations: [`${side}-${toe.mt}-metatarsal-bone`, toe.hasMid ? `${side}-${toe.key}-middle-phalanx` : `${side}-${toe.key}-distal-phalanx`],
      muscleAttachments: ['Interóseos y lumbricales', ...(mtNum === 1 ? ['Abductor y flexor corto del hallux', 'Aductor del hallux'] : [])],
      clinicalPearl: 'La inflamación aguda por cristales de urato en la 1.ª articulación metatarsofalángica (podagra) es la presentación clásica de la gota.',
    });

    if (toe.hasMid) {
      const mIdx = i - 1;
      LOWER_LIMB.push({
        id: `${side}-${toe.key}-middle-phalanx`,
        fma: side === 'right' ? R_TMP_FMA[mIdx] : L_TMP_FMA[mIdx],
        spanishName: `Falange media del ${toe.es} ${sideL(lat)}`,
        latinName: `Phalanx media ${toe.la} (${sideLat(lat)})`,
        synonyms: [`falange media pie ${mtNum}`],
        region: 'pelvis-miembro-inferior',
        subgroup: 'Falanges del pie',
        division: 'apendicular',
        boneType: 'largo',
        laterality: lat,
        pairId: `${opp}-${toe.key}-middle-phalanx`,
        description: `Falange intermedia corta y ancha del ${toe.es} (ausente en el hallux). Recibe el flexor corto de los dedos.`,
        landmarks: ['Base proximal', 'Cabeza distal pequeña'],
        articulations: [`${side}-${toe.key}-proximal-phalanx`, `${side}-${toe.key}-distal-phalanx`],
        muscleAttachments: ['Flexor corto de los dedos', 'Extensor largo de los dedos'],
        clinicalPearl: 'En el 5.º dedo es frecuente la fusión congénita (sinfalangismo) entre las falanges media y distal sin repercusión clínica.',
      });
    }

    LOWER_LIMB.push({
      id: `${side}-${toe.key}-distal-phalanx`,
      fma: side === 'right' ? R_TDP_FMA[i] : L_TDP_FMA[i],
      spanishName: `Falange distal del ${toe.es} ${sideL(lat)}`,
      latinName: `Phalanx distalis ${toe.la} (${sideLat(lat)})`,
      synonyms: [`falange distal pie ${mtNum}`],
      region: 'pelvis-miembro-inferior',
      subgroup: 'Falanges del pie',
      division: 'apendicular',
      boneType: 'largo',
      laterality: lat,
      pairId: `${opp}-${toe.key}-distal-phalanx`,
      description: `Segmento terminal del ${toe.es} que sostiene la lámina ungueal y contribuye al impulso final durante el despegue del paso.`,
      landmarks: ['Base articular', 'Tuberosidad ungueal'],
      articulations: [toe.hasMid ? `${side}-${toe.key}-middle-phalanx` : `${side}-${toe.key}-proximal-phalanx`],
      muscleAttachments: [mtNum === 1 ? 'Flexor largo y extensor largo del hallux' : 'Flexor largo y extensor largo de los dedos'],
      clinicalPearl: 'Las fracturas de falanges distales por traumatismo directo (golpe contra muebles o caída de objetos) suelen manejarse de manera conservadora con vendaje en sindactilia («buddy taping»).',
    });
  }

  LOWER_LIMB.push({
    id: `${side}-sesamoid-bones-of-the-foot`,
    fma: side === 'right' ? 'FMA45097' : 'FMA45098',
    spanishName: `Huesos sesamoideos del pie ${sideL(lat)}`,
    latinName: `Ossa sesamoidea pedis (${sideLat(lat)})`,
    synonyms: ['sesamoideos del hallux', 'sesamoideos plantares'],
    region: 'pelvis-miembro-inferior',
    subgroup: 'Sesamoideos',
    division: 'apendicular',
    boneType: 'sesamoideo',
    laterality: lat,
    pairId: `${opp}-sesamoid-bones-of-the-foot`,
    description:
      'Par de pequeños huesos constantes (medial/tibial y lateral/fibular) incluidos en los tendones del flexor corto del hallux bajo la cabeza del 1.er metatarsiano.',
    landmarks: ['Carilla dorsal articular con la cabeza del 1.er MTT', 'Surco intersesamoideo (tendón flexor largo del hallux)'],
    articulations: [`${side}-first-metatarsal-bone`],
    muscleAttachments: ['Flexor corto del hallux', 'Abductor y aductor del hallux'],
    clinicalPearl: 'Actúan como poleas protectoras del tendón del flexor largo del hallux durante la marcha; la inflamación repetitiva en corredores o bailarines produce sesamoiditis.',
  });
}

export const APPENDICULAR_BONES: BoneRecord[] = [...UPPER_LIMB, ...LOWER_LIMB];
