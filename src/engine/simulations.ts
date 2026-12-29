import type { AnatomyStructure, SystemId } from '../data/anatomyTypes';

export interface Phase {
  start: number;
  title: string;
  text: string;
  targets: string[];
}

export interface Simulation {
  id: string;
  name: string;
  seconds: number;
  phases: Phase[];
  gain: number;
}

const p = (start: number, title: string, text: string, targets: string): Phase => ({
  start,
  title,
  text,
  targets: targets.split(' '),
});
const sim = (id: string, name: string, seconds: number, phases: Phase[], gain = 1): Simulation => ({
  id,
  name,
  seconds,
  phases,
  gain,
});

export function phaseAt(simulation: Simulation, t: number) {
  let index = 0;
  while (simulation.phases[index + 1]?.start <= t) index++;
  return simulation.phases[index];
}

export function protagonist(phase: Phase, s: AnatomyStructure) {
  return phase.targets.includes(s.meshId) || (!!s.animRole && phase.targets.includes(s.animRole));
}

const heart = [
  p(
    0,
    'Sístole auricular',
    'Las aurículas completan el llenado ventricular a través de las válvulas AV.',
    'atrium'
  ),
  p(
    0.16,
    'Contracción · S1',
    'Se cierran las válvulas AV. Aumenta la presión sin cambio de volumen.',
    'ventricle'
  ),
  p(
    0.25,
    'Eyección',
    'Al superar la presión arterial se abren las válvulas aórtica y pulmonar.',
    'ventricle ascending-aorta pulmonary-trunk'
  ),
  p(
    0.52,
    'Diástole · S2',
    'Se cierran las semilunares y cae la presión ventricular a volumen constante.',
    'great-vessel'
  ),
  p(
    0.62,
    'Llenado pasivo',
    'La presión auricular supera la ventricular y se abren las válvulas AV.',
    'atrium ventricle'
  ),
];
const pulse = [
  p(0, 'Ascenso sistólico', 'La eyección distiende la aorta y origina una onda de presión.', 'artery'),
  p(
    0.36,
    'Incisura dicrótica',
    'El cierre aórtico produce una muesca en el trazado de presión.',
    'ascending-aorta'
  ),
  p(0.46, 'Descenso diastólico', 'El retroceso elástico mantiene el flujo entre latidos.', 'artery'),
];
function rhythms(vascular = false) {
  const rates: [string, string, number][] = [
    ['normal', vascular ? 'Onda de pulso' : 'Ciclo cardíaco', 72],
    ['fast', 'Taquicardia', 130],
    ['slow', 'Bradicardia', 48],
  ];
  return rates.map(([id, name, bpm]) => sim(id, `${name} · ${bpm} lpm`, 60 / bpm, vascular ? pulse : heart));
}
const breath = [
  p(
    0,
    'Inspiración',
    'El diafragma desciende. Las costillas se elevan en asa de balde y el esternón avanza en brazo de bomba.',
    'diaphragm-dome rib cartilage sternum airway lung-lobe muscle-respiratory'
  ),
  p(
    0.42,
    'Espiración',
    'Los músculos se relajan. El retroceso elástico pulmonar expulsa el aire.',
    'lung-lobe airway rib diaphragm-dome muscle-respiratory'
  ),
];
const quiet = sim('quiet', 'Ventilación tranquila', 5, breath);
const forced = sim(
  'forced',
  'Inspiración forzada',
  3.6,
  [
    p(
      0,
      'Reclutamiento accesorio',
      'Escalenos y esternocleidomastoideos elevan el tórax. Aumenta la excursión diafragmática.',
      'sternocleidomastoid muscle-respiratory sternum rib cartilage diaphragm-dome lung-lobe airway'
    ),
    breath[1],
  ],
  1.75
);
const neural = [
  sim('motor', 'Vía motora descendente', 3, [
    p(
      0,
      'Salida motora',
      'La orden desciende hacia las motoneuronas del asta anterior.',
      'cord spinal-nerve-roots'
    ),
    p(
      0.48,
      'Conducción saltatoria',
      'En el axón mielinizado, el potencial se regenera en cada nodo de Ranvier.',
      'nerve-root'
    ),
  ]),
  sim('sensory', 'Vía sensitiva ascendente', 3, [
    p(0, 'Aferencia', 'Un estímulo periférico inicia impulsos en la fibra sensitiva.', 'nerve-root'),
    p(
      0.52,
      'Entrada dorsal',
      'La señal entra por la raíz posterior y asciende hacia centros superiores.',
      'cord spinal-nerve-roots'
    ),
  ]),
  sim('reflex', 'Arco reflejo segmentario', 2.4, [
    p(0, 'Estiramiento', 'El huso muscular activa una aferente Ia.', 'nerve-root'),
    p(
      0.4,
      'Sinapsis medular',
      'La aferente excita a la motoneurona alfa del mismo músculo.',
      'cord spinal-nerve-roots'
    ),
    p(0.6, 'Respuesta motora', 'El axón sale por la raíz anterior y provoca la contracción.', 'nerve-root'),
  ]),
];
const swallow = sim('swallow', 'Deglución en tres fases', 5, [
  p(
    0,
    'Fase oral',
    'La lengua presiona el bolo contra el paladar y lo desplaza hacia atrás.',
    'gi-segment gland duct salivary-duct'
  ),
  p(
    0.32,
    'Fase faríngea',
    'Se eleva la laringe y los constrictores conducen el bolo al esófago.',
    'gi-segment nerve-root'
  ),
  p(0.55, 'Fase esofágica', 'La onda peristáltica propulsa el bolo hacia el estómago.', 'gi-segment'),
]);
const chew = sim('chew', 'Masticación', 1.6, [
  p(0, 'Oclusión', 'La mandíbula asciende y los dientes fragmentan el alimento.', 'gi-segment'),
  p(0.5, 'Apertura', 'La lengua reposiciona el alimento y lo mezcla con saliva.', 'gi-segment salivary-duct'),
]);
const propulsion = sim('bolus', 'Peristalsis propulsiva', 5, [
  p(0, 'Contracción proximal', 'La capa circular se contrae detrás del contenido.', 'gi-segment'),
  p(0.45, 'Avance distal', 'La relajación por delante del bolo permite su avance.', 'gi-segment'),
]);
const mixing = sim('mix', 'Mezcla del contenido', 3, [
  p(0, 'Compresión', 'La pared muscular contrae segmentos locales y mezcla el contenido.', 'gi-segment'),
  p(0.5, 'Redistribución', 'Al relajarse la pared, el contenido vuelve a distribuirse.', 'gi-segment'),
]);
const perfusion = sim('perfusion', 'Perfusión y retorno venoso', 3, [
  p(0, 'Entrada arterial', 'La sangre arterial aporta oxígeno al lecho capilar.', 'artery'),
  p(
    0.35,
    'Intercambio tisular',
    'El oxígeno difunde desde los capilares al tejido.',
    'gland uterus-organ kidney lymph-node-zone'
  ),
  p(0.65, 'Drenaje venoso', 'Las vénulas recogen la sangre que sale del tejido.', 'vein'),
]);
const bile = sim('bile', 'Vaciamiento biliar', 5, [
  p(0, 'Contracción vesicular', 'La colecistocinina favorece la contracción de la vesícula.', 'gallbladder'),
  p(
    0.4,
    'Entrega de bilis',
    'La bilis pasa por el conducto cístico hacia el colédoco y el duodeno.',
    'cystic-duct cystic biliary duodenum'
  ),
]);
const portal = sim('portal', 'Flujo portal y arterial', 4, [
  p(
    0,
    'Doble aporte',
    'La vena porta aporta nutrientes y la arteria hepática aporta sangre oxigenada.',
    'portal portal-venules artery'
  ),
  p(
    0.35,
    'Sinusoides',
    'La sangre se mezcla en sinusoides y permite el intercambio con hepatocitos.',
    'liver sinusoids'
  ),
  p(
    0.7,
    'Salida venosa',
    'La sangre converge en venas centrales y drena a las venas hepáticas.',
    'central-vein hepatic-veins'
  ),
]);
const hormonal = sim('hormone', 'Secreción endocrina', 4, [
  p(0, 'Estímulo glandular', 'La célula endocrina responde a una señal reguladora.', 'gland'),
  p(0.4, 'Paso a la sangre', 'La hormona pasa al intersticio y alcanza los capilares.', 'gland vein'),
]);
const immune = sim('immune', 'Vigilancia inmunitaria', 5, [
  p(0, 'Reconocimiento', 'Las células presentadoras procesan antígenos y exponen péptidos.', 'lymph-node-zone'),
  p(
    0.45,
    'Activación',
    'Con coestimulación, los linfocitos específicos proliferan y se diferencian.',
    'lymph-node-zone'
  ),
]);
const bladder = [
  p(
    0,
    'Llenado simpático',
    'El detrusor se relaja y el cuello vesical aumenta su tono. La presión sube poco.',
    'ureter bladder'
  ),
  p(0.7, 'Reflejo miccional', 'La distensión activa aferencias sacras. Aumenta el tono parasimpático.', 'bladder'),
  p(
    0.78,
    'Vaciamiento',
    'El detrusor se contrae y los esfínteres se relajan de forma coordinada.',
    'bladder duct'
  ),
];
const load = [
  p(
    0,
    'Carga',
    'El desplazamiento articular tensa las fibras de los ligamentos estabilizadores.',
    'joint-ligament'
  ),
  p(0.5, 'Descarga', 'Al disminuir la carga, las fibras recuperan progresivamente su longitud.', 'joint-ligament'),
];
const hearing = [
  p(0, 'Tímpano', 'Las variaciones de presión hacen vibrar la membrana timpánica.', 'tympanum'),
  p(0.22, 'Cadena osicular', 'Martillo, yunque y estribo transmiten la vibración a la ventana oval.', 'ossicle'),
  p(
    0.55,
    'Cóclea',
    'La onda en la membrana basilar desplaza los estereocilios de las células ciliadas.',
    'cochlea'
  ),
  p(
    0.8,
    'VIII par',
    'Las fibras del nervio coclear conducen los potenciales al tronco encefálico.',
    'vestibulocochlear-nerve'
  ),
];
const marrow = [
  p(0, 'Proliferación', 'Las células madre hematopoyéticas originan progenitores en la médula roja.', 'organelle'),
  p(0.5, 'Maduración', 'Las células maduras atraviesan el endotelio sinusoidal y pasan a la sangre.', 'organelle'),
];
const lactation = [
  p(
    0,
    'Reflejo neuroendocrino',
    'El estímulo sensitivo desencadena la liberación de oxitocina desde la neurohipófisis.',
    'gland'
  ),
  p(
    0.4,
    'Eyección láctea',
    'La contracción mioepitelial impulsa la leche de los alvéolos a los conductos.',
    'duct'
  ),
];

const conduction = [
  p(
    0,
    'Primer nodo',
    'Se abren canales de Na⁺ y se genera un potencial de acción en el nodo proximal.',
    'node1'
  ),
  p(
    0.2,
    'Corriente local',
    'La mielina limita la pérdida de corriente a través de la membrana.',
    'sheath core'
  ),
  p(0.34, 'Segundo nodo', 'El siguiente nodo alcanza el umbral y regenera el impulso.', 'node2'),
];
const release = [
  p(0, 'Llega el impulso', 'El potencial de acción despolariza el botón presináptico.', 'bouton'),
  p(
    0.18,
    'Entrada de calcio',
    'El voltaje abre canales de Ca²⁺ cerca de las vesículas preparadas.',
    'calcium'
  ),
];
const motor = [
  p(0, 'Impulso motor', 'La señal llega a las ramas terminales de la motoneurona.', 'motor terminals'),
  p(
    0.2,
    'Liberación de ACh',
    'La acetilcolina difunde por la hendidura hacia la placa motora.',
    'ach terminals'
  ),
];
const activation = p(
  0,
  'Activación',
  'El Ca²⁺ se une a la troponina C y permite la interacción de actina y miosina.',
  'thin-left thin-right'
);
const relaxation = p(
  0.68,
  'Relajación',
  'El retículo recaptura Ca²⁺. Disminuyen los puentes activos y la tensión.',
  'heads thick'
);

export const simulations: Record<SystemId, Simulation[]> = {
  axon: [
    sim('saltatory', 'Conducción saltatoria', 6, [
      ...conduction,
      p(
        0.51,
        'Segundo internodo',
        'La corriente local despolariza la membrana del tercer nodo.',
        'internode core'
      ),
      p(
        0.67,
        'Tercer nodo',
        'Aparece otro potencial de acción completo y la membrana se repolariza.',
        'node3'
      ),
    ]),
    sim('block', 'Bloqueo por desmielinización', 6, [
      ...conduction,
      p(
        0.51,
        'Pérdida de mielina',
        'El segmento translúcido representa la pérdida de aislamiento. Se disipa más corriente.',
        'internode core'
      ),
      p(
        0.67,
        'Señal subumbral',
        'En este ejemplo grave el nodo distal se despolariza poco y no dispara.',
        'node3'
      ),
    ]),
  ],
  sinapsis: [
    sim('glutamate', 'Transmisión excitadora', 5, [
      ...release,
      p(0.34, 'Exocitosis', 'Las vesículas se fusionan con la membrana y liberan glutamato.', 'docked'),
      p(
        0.5,
        'Respuesta excitadora',
        'El glutamato activa receptores AMPA y se despolariza la espina.',
        'ampa spine'
      ),
      p(0.75, 'Recuperación', 'La captación de glutamato limita la duración de la señal.', 'spine reserve'),
    ]),
    sim(
      'low-ca',
      'Entrada reducida de calcio',
      5,
      [
        release[0],
        p(0.18, 'Poco calcio', 'Entra menos Ca²⁺ al botón pese a la llegada del impulso.', 'calcium'),
        p(
          0.34,
          'Menor liberación',
          'Se fusionan menos vesículas. Llega menos glutamato a la hendidura.',
          'docked'
        ),
        p(
          0.5,
          'Respuesta menor',
          'Se abren menos receptores AMPA y la despolarización es más pequeña.',
          'ampa spine'
        ),
        p(0.75, 'Recuperación', 'Al retirarse el glutamato decae la respuesta local.', 'spine'),
      ],
      0.28
    ),
  ],
  'placa-motora': [
    sim('endplate', 'Activación de la placa motora', 5, [
      ...motor,
      p(
        0.36,
        'Potencial de placa',
        'Los receptores nicotínicos conducen una corriente neta de entrada.',
        'nachr folds'
      ),
      p(0.56, 'Impulso muscular', 'Superado el umbral, se propaga un potencial por el sarcolema.', 'fiber'),
      p(
        0.78,
        'Fin de la señal',
        'La acetilcolinesterasa hidroliza la acetilcolina y cesa la activación de receptores.',
        'nachr'
      ),
    ]),
    sim(
      'myasthenia',
      'Miastenia · fallo de transmisión',
      5,
      [
        ...motor,
        p(
          0.36,
          'Menos receptores',
          'Con menos receptores funcionales, la misma liberación produce un potencial de placa menor.',
          'nachr folds'
        ),
        p(
          0.56,
          'Umbral no alcanzado',
          'En este ejemplo la señal local es insuficiente para iniciar un potencial muscular.',
          'fiber'
        ),
        p(0.78, 'Fin de la señal', 'La acetilcolina se degrada y el potencial de placa decae.', 'nachr'),
      ],
      0.32
    ),
  ],
  sarcomero: [
    sim('sliding', 'Acortamiento del sarcómero', 6, [
      activation,
      p(
        0.2,
        'Deslizamiento',
        'Los puentes cruzados desplazan los filamentos finos hacia la línea M.',
        'heads thin-left thin-right'
      ),
      p(
        0.5,
        'Discos Z más próximos',
        'La banda A conserva su longitud. Disminuyen la banda I y la zona H.',
        'z-left z-right middle'
      ),
      p(
        0.68,
        'Retorno',
        'Cae el Ca²⁺ citosólico. Una fuerza externa devuelve el sarcómero a su longitud inicial.',
        'thick heads z-left z-right'
      ),
    ]),
    sim('isometric', 'Contracción isométrica', 6, [
      activation,
      p(
        0.2,
        'Fuerza sin acortamiento',
        'Se forman puentes cruzados mientras la carga mantiene fijos los extremos.',
        'heads thick'
      ),
      p(
        0.5,
        'Longitud constante',
        'En este modelo idealizado aumenta la tensión sin que se acerquen los discos Z.',
        'z-left z-right heads'
      ),
      relaxation,
    ]),
  ],
  corazon: [
    ...rhythms(),
    sim('blood', 'Flujo derecho e izquierdo', 3, [
      p(
        0,
        'Dos circuitos',
        'La sangre venosa (azul) pasa al ventrículo derecho y la oxigenada (roja) al izquierdo.',
        'atrium'
      ),
      heart[1],
      p(
        0.25,
        'Salidas paralelas',
        'El ventrículo derecho eyecta al tronco pulmonar y el izquierdo a la aorta.',
        'pulmonary-trunk ascending-aorta'
      ),
      heart[3],
      p(
        0.62,
        'Retorno venoso',
        'Las cavas llenan la aurícula derecha y las venas pulmonares llenan la izquierda.',
        'atrium superior-vena-cava'
      ),
    ]),
  ],
  vascular: [
    ...rhythms(true),
    sim('blood', 'Circulación sistémica', 4, [
      p(0, 'Distribución', 'La aorta distribuye sangre rica en oxígeno a los órganos.', 'artery'),
      p(0.5, 'Retorno', 'Las venas cavas devuelven sangre pobre en oxígeno a la aurícula derecha.', 'vein'),
    ]),
  ],
  respiratorio: [
    quiet,
    forced,
    sim('gas', 'Intercambio de O₂ y CO₂', 5, [
      p(
        0,
        'Entrada de O₂',
        'El O₂ difunde de los alvéolos a la sangre según su gradiente de presión parcial.',
        'lung-lobe'
      ),
      p(
        0.42,
        'Salida de CO₂',
        'El CO₂ difunde simultáneamente hacia el alvéolo y se elimina al espirar.',
        'lung-lobe airway'
      ),
    ]),
  ],
  diafragma: [quiet, forced],
  esqueletico: [quiet, forced],
  laringe: [
    sim('voice', 'Fonación glótica', 2, [
      p(0, 'Aducción', 'Los músculos aductores aproximan los pliegues vocales.', 'larynx-muscle'),
      p(
        0.25,
        'Vibración ralentizada',
        'La presión subglótica y el retroceso elástico mantienen la oscilación.',
        'vocal-fold'
      ),
    ]),
    quiet,
  ],
  nariz: [
    sim('sinus', 'Flujo aéreo sinusal', 5, [
      p(0, 'Ventilación nasal', 'Los cornetes aumentan el contacto del aire con la mucosa.', 'airway'),
      p(
        0.42,
        'Comunicación sinusal',
        'Los ostios permiten el intercambio de aire entre los senos y la cavidad nasal.',
        'sinus'
      ),
    ]),
    quiet,
  ],
  medula: neural,
  nervios: neural,
  encefalo: [
    sim('reveal', 'Retracción cortical', 7, [
      p(
        0,
        'Apertura didáctica',
        'La corteza izquierda se separa para exponer estructuras profundas.',
        'left-cortex'
      ),
      p(
        0.28,
        'Sistema ventricular',
        'El LCR circula de los ventrículos laterales al tercero y por el acueducto al cuarto.',
        'left-lateral-ventricle third-ventricle cerebral-aqueduct fourth-ventricle'
      ),
      p(0.8, 'Cierre', 'Se restituye la relación espacial entre corteza y tronco encefálico.', 'left-cortex'),
    ]),
    sim('brainstem', 'Vía motora del tronco', 4, [
      p(0, 'Corteza motora', 'Los axones corticoespinales parten del lóbulo frontal.', 'left-frontal'),
      p(
        0.4,
        'Descenso',
        'La vía pasa por el mesencéfalo, el puente y las pirámides bulbares.',
        'midbrain pons medulla'
      ),
    ]),
  ],
  dientes: [chew, swallow],
  lengua: [swallow, chew],
  salivales: [
    sim('saliva', 'Secreción salival', 4, [
      p(0, 'Acinos', 'La estimulación parasimpática promueve una secreción acuosa.', 'gland'),
      p(0.45, 'Conductos', 'Los conductos modifican los electrolitos y llevan la saliva a la boca.', 'duct'),
    ]),
    sim(
      'salivary-reflex',
      'Reflejo salival',
      2.5,
      [
        p(
          0,
          'Estímulo gustativo',
          'Las señales gustativas activan los núcleos salivatorios del tronco encefálico.',
          'tongue'
        ),
        p(
          0.35,
          'Respuesta parasimpática',
          'La señal parasimpática aumenta el flujo salival hacia la cavidad oral.',
          'gland duct'
        ),
      ],
      1.5
    ),
  ],
  faringe: [swallow, propulsion],
  esofago: [propulsion, swallow],
  estomago: [propulsion, mixing],
  intestinos: [propulsion, mixing],
  higado: [portal, bile],
  vesicula: [
    bile,
    sim('storage', 'Almacenamiento biliar', 6, [
      p(
        0,
        'Secreción hepática',
        'Los hepatocitos secretan bilis que alcanza los conductos hepáticos.',
        'intrahepatic-ducts common-hepatic-duct'
      ),
      p(
        0.55,
        'Concentración',
        'Entre comidas, la vesícula almacena bilis y absorbe agua y electrolitos.',
        'gallbladder'
      ),
    ]),
  ],
  pancreas: [
    sim('pancreatic', 'Secreción exocrina', 5, [
      p(0, 'Acinos pancreáticos', 'La colecistocinina estimula la secreción de enzimas digestivas.', 'gland'),
      p(0.48, 'Bicarbonato', 'La secretina estimula los conductos para neutralizar el quimo ácido.', 'duct'),
    ]),
    hormonal,
  ],
  rinones: [
    sim('filter', 'Filtración glomerular', 5, [
      p(0, 'Aporte renal', 'La arteriola aferente lleva sangre al ovillo capilar.', 'artery'),
      p(0.3, 'Ultrafiltración', 'La presión neta impulsa agua y solutos pequeños al espacio de Bowman.', 'kidney'),
      p(0.7, 'Drenaje', 'Tras el procesamiento tubular, la orina llega a la pelvis renal y al uréter.', 'ureter'),
    ]),
    sim('urine', 'Peristalsis ureteral', 3, [
      p(0, 'Inicio proximal', 'El músculo liso se activa junto a la pelvis renal.', 'kidney'),
      p(0.25, 'Propulsión', 'La contracción viaja hacia la vejiga e impulsa un bolo de orina.', 'ureter'),
    ]),
  ],
  vejiga: [
    sim('void', 'Ciclo miccional', 8, bladder),
    sim('fill', 'Almacenamiento prolongado', 12, [
      bladder[0],
      { ...bladder[1], start: 0.84 },
      { ...bladder[2], start: 0.9 },
    ]),
  ],
  hipofisis: [
    sim('axis', 'Pulsos hipotálamo-hipofisarios', 6, [
      p(
        0,
        'Hipotálamo',
        'Las neuronas liberan factores reguladores al sistema porta hipofisario.',
        'hypothalamus'
      ),
      p(
        0.45,
        'Adenohipófisis',
        'Las células diana responden con un pulso de secreción hormonal.',
        'pituitary-gland'
      ),
    ]),
    hormonal,
  ],
  pineal: [
    sim('night', 'Ritmo circadiano · 24 h', 12, [
      p(0, 'Luz diurna', 'La luz captada por la retina inhibe la producción pineal de melatonina.', 'gland'),
      p(
        0.5,
        'Oscuridad',
        'La señal simpática nocturna favorece la síntesis y liberación de melatonina.',
        'gland vein'
      ),
    ]),
    hormonal,
  ],
  tiroides: [hormonal, perfusion],
  suprarrenales: [hormonal, perfusion],
  timo: [
    sim('selection', 'Selección tímica', 6, [
      p(
        0,
        'Selección positiva',
        'En la corteza sobreviven timocitos capaces de reconocer el MHC propio.',
        'lymph-node-zone'
      ),
      p(
        0.5,
        'Selección negativa',
        'En la médula se eliminan muchos clones fuertemente autorreactivos.',
        'lymph-node-zone'
      ),
    ]),
    perfusion,
  ],
  bazo: [immune, perfusion],
  ganglio: [
    sim('lymph', 'Tránsito B → T → médula', 6, [
      p(0, 'Folículos B', 'La cápsula se retira para mostrar los folículos de la corteza.', 'capsule follicles'),
      p(0.35, 'Paracorteza T', 'Las células dendríticas presentan antígenos a los linfocitos T.', 'paracortex'),
      p(
        0.66,
        'Médula',
        'La linfa recorre los senos medulares y sale por el vaso eferente.',
        'medulla efferent-vessel'
      ),
    ]),
    immune,
  ],
  amigdalas: [
    immune,
    sim('mucosa', 'Defensa de la mucosa', 4, [
      p(0, 'Criptas', 'Los antígenos orofaríngeos contactan con el epitelio de las criptas.', 'lymph-node-zone'),
      p(
        0.45,
        'Respuesta local',
        'La activación de linfocitos B favorece la producción local de anticuerpos.',
        'lymph-node-zone'
      ),
    ]),
  ],
  ojo: [
    sim('light', 'Reflejo fotomotor', 4, [
      p(0, 'Miosis', 'La luz activa la vía parasimpática y contrae el esfínter pupilar.', 'iris nerve-root'),
      p(0.5, 'Midriasis', 'En penumbra predomina la acción simpática del dilatador del iris.', 'iris'),
    ]),
    sim('lens', 'Acomodación', 4, [
      p(
        0,
        'Visión próxima',
        'El músculo ciliar se contrae, disminuye la tensión zonular y el cristalino se abomba.',
        'lens'
      ),
      p(
        0.5,
        'Visión lejana',
        'Al relajarse el músculo ciliar, aumenta la tensión zonular y se aplana el cristalino.',
        'lens'
      ),
    ]),
    sim('gaze', 'Movimientos oculares', 4, [
      p(
        0,
        'Abducción',
        'El recto lateral, inervado por el VI par, dirige la mirada hacia fuera.',
        'lateral-rectus'
      ),
      p(
        0.5,
        'Aducción',
        'El recto medial, inervado por el III par, dirige la mirada hacia dentro.',
        'medial-rectus'
      ),
    ]),
  ],
  oido: [
    sim('sound', 'Transmisión del sonido', 4, hearing),
    sim('soft', 'Sonido de baja amplitud', 4, hearing, 0.35),
  ],
  piel: [
    sim('heat', 'Vasodilatación y sudoración', 5, [
      p(0, 'Vasodilatación', 'El aumento del flujo cutáneo facilita la pérdida de calor.', 'skin-vessel'),
      p(
        0.45,
        'Sudoración',
        'Las fibras simpáticas colinérgicas activan glándulas ecrinas. La evaporación enfría la piel.',
        'sweat-gland'
      ),
    ]),
    sim('cold', 'Termoconservación', 5, [
      p(0, 'Vasoconstricción', 'La descarga simpática reduce el flujo cutáneo y conserva calor.', 'skin-vessel'),
      p(
        0.5,
        'Piloerección',
        'Se contrae el músculo erector del pelo. Su efecto aislante en humanos es pequeño.',
        'arrector-pili'
      ),
    ]),
  ],
  muscular: [
    sim('alternate', 'Agonista y antagonista', 3, [
      p(
        0,
        'Agonista',
        'El agonista se acorta mientras disminuye la actividad de su antagonista.',
        'muscle-agonist'
      ),
      p(
        0.5,
        'Antagonista',
        'Al invertir el movimiento se intercambian los papeles funcionales.',
        'muscle-antagonist'
      ),
    ]),
    forced,
  ],
  articulaciones: [
    sim('load', 'Tensión ligamentaria', 4, load),
    sim('light-load', 'Carga reducida', 4, load, 0.38),
  ],
  utero: [
    perfusion,
    sim('uterine', 'Contracción miometrial', 6, [
      p(
        0,
        'Contracción',
        'El aumento del calcio intracelular activa el músculo liso del miometrio.',
        'uterus-organ'
      ),
      p(0.5, 'Relajación', 'Al disminuir el calcio citosólico se reduce la tensión muscular.', 'uterus-organ'),
    ]),
  ],
  prostata: [
    perfusion,
    sim('prostatic', 'Secreción prostática', 4, [
      p(0, 'Producción', 'El epitelio glandular produce un líquido rico en citrato y enzimas.', 'gland'),
      p(0.5, 'Drenaje', 'Los conductillos prostáticos desembocan en la uretra prostática.', 'urethra'),
    ]),
  ],
  celula: [
    sim('protein', 'Vía secretora celular', 8, [
      p(
        0,
        'Núcleo',
        'La transcripción genera ARN mensajero que sale por los poros nucleares.',
        'chromatin nuclear-envelope'
      ),
      p(
        0.25,
        'RE rugoso',
        'Los ribosomas sintetizan la proteína y la introducen en el retículo.',
        'rough-er ribosomes'
      ),
      p(0.5, 'Golgi', 'El aparato de Golgi modifica y clasifica la carga secretora.', 'golgi-apparatus'),
      p(
        0.75,
        'Exocitosis',
        'Las vesículas se fusionan con la membrana plasmática y liberan su contenido.',
        'vesicles'
      ),
    ]),
    sim('atp', 'ATP mitocondrial', 4, [
      p(
        0,
        'Gradiente de protones',
        'La cadena respiratoria bombea protones hacia el espacio intermembrana.',
        'mitochondria'
      ),
      p(
        0.5,
        'Síntesis de ATP',
        'El retorno de protones por la ATP sintasa impulsa la fosforilación del ADP.',
        'mitochondria'
      ),
    ]),
  ],
  lobulillo: [
    portal,
    sim('canaliculi', 'Flujo canalicular', 5, [
      p(
        0,
        'Hepatocitos',
        'Los hepatocitos vierten bilis a los canalículos entre células vecinas.',
        'centrilobular-hepatocytes'
      ),
      p(
        0.5,
        'Tríada portal',
        'La bilis avanza hacia los conductos periféricos en sentido opuesto a la sangre.',
        'bile-ducts'
      ),
    ]),
  ],
  'medula-osea': [
    sim('marrow', 'Hematopoyesis', 6, marrow),
    sim(
      'epo',
      'Respuesta a eritropoyetina',
      5,
      [
        p(0, 'Señal renal', 'La hipoxia aumenta la liberación renal de eritropoyetina.', 'organelle'),
        p(
          0.35,
          'Eritropoyesis',
          'La eritropoyetina favorece la supervivencia de progenitores eritroides.',
          'organelle'
        ),
      ],
      1.6
    ),
  ],
  placenta: [
    sim('exchange', 'Intercambio materno-fetal', 6, [
      p(
        0,
        'Aporte fetal',
        'Dos arterias umbilicales llevan sangre fetal pobre en O₂ a las vellosidades.',
        'umbilical-arteries'
      ),
      p(
        0.33,
        'Barrera placentaria',
        'El O₂ pasa al feto y el CO₂ a la madre sin mezcla directa de ambas sangres.',
        'placental-vessels'
      ),
      p(0.66, 'Retorno fetal', 'La vena umbilical lleva sangre oxigenada hacia el feto.', 'umbilical-vein'),
    ]),
    sim('maternal', 'Perfusión materna', 5, [
      p(0, 'Entrada materna', 'Las arterias espirales vierten sangre en el espacio intervelloso.', 'basal-plate'),
      p(
        0.5,
        'Drenaje uterino',
        'Tras bañar las vellosidades, la sangre materna vuelve por las venas uterinas.',
        'basal-plate'
      ),
    ]),
  ],
  mama: [
    sim('milk', 'Reflejo de eyección láctea', 5, lactation),
    sim('synthesis', 'Síntesis de leche', 7, [
      p(0, 'Prolactina', 'La prolactina estimula la síntesis en el epitelio alveolar.', 'gland'),
      p(0.55, 'Secreción alveolar', 'Los componentes de la leche se acumulan en la luz de los alvéolos.', 'gland'),
    ]),
  ],
};
