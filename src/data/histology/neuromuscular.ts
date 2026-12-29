import { buildCompactSystem } from '../systemBuilder';
import type { SystemId } from '../anatomyTypes';

type Part = [
  mesh: string,
  name: string,
  latin: string,
  color: string,
  description: string,
  tip: string,
  pearl: string,
];
type Section = [label: string, parts: Part[]];
type Case = [target: string, vignette: string, question: string, explanation: string];

function plate(
  id: SystemId,
  name: string,
  tagline: string,
  view: [number, number, number],
  sections: Section[],
  cases: Case[]
) {
  const repoUrl = 'https://github.com/bravejohnxvi-tech/eva-atlas';
  const specs = sections.flatMap(([subgroup, parts], index) =>
    parts.map(([meshId, es, la, color, desc, tip, pearl], animOrder) => ({
      meshId,
      es,
      la,
      color,
      desc,
      pearl,
      keyPoints: [tip],
      fma: '',
      typeLabel: 'Microanatomía',
      subgroup,
      regionKey: 'grupo' + index,
      animOrder,
    }))
  );
  const regions = Object.fromEntries(
    sections.map(([label, parts], i) => ['grupo' + i, { label, color: parts[0][3], division: label }])
  );
  return buildCompactSystem({
    id,
    name,
    shortName: name,
    tagline,
    description: tagline + '. Esquema tridimensional ampliado, sin escala.',
    macroSystemId: 'histologia',
    firestoreRegion: 'histologia',
    prefix: 'nm-' + id,
    modelUrl: '/models/' + id + '.glb',
    canonicalSize: 3,
    accentHex: specs[0].color,
    animation: { id: 'neuromuscular', label: 'Simular', activeLabel: 'En movimiento', tooltip: tagline },
    keyPointsTitle: 'Qué observar',
    regions,
    specs,
    cameraPresets: [
      {
        id: 'principal',
        label: 'Vista de estudio',
        shortLabel: 'Estudio',
        position: view,
        target: [0, 0, 0],
      },
      {
        id: 'frontal',
        label: 'Vista frontal',
        shortLabel: 'Frontal',
        position: [0, 0, 4.85],
        target: [0, 0, 0],
      },
      {
        id: 'oblicua',
        label: 'Vista oblicua',
        shortLabel: 'Oblicua',
        position: [-2.8, 2.6, 3.6],
        target: [0, 0, 0],
      },
    ],
    guidedTour: sections.map(([title, parts], i) => ({
      id: id + '-paso-' + i,
      title,
      subtitle: parts[0][1],
      description: parts[0][4],
      studyTip: parts[0][5],
      presetId: i === 1 ? 'frontal' : 'principal',
      focusMeshId: parts[0][0],
      highlightMeshIds: parts.map((p) => p[0]),
    })),
    clinicalQuestions: cases.map(([targetMeshId, vignette, question, explanation], i) => {
      const target = specs.find((s) => s.meshId === targetMeshId)!;
      const choices = specs.filter((s) => s !== target).slice(-3);
      choices.splice((specs.indexOf(target) + i) % 4, 0, target);
      return {
        id: id + '-caso-' + i,
        regionKey: target.regionKey,
        targetMeshId,
        vignette,
        question,
        explanation,
        options: choices.map((s) => ({ meshId: s.meshId, label: s.es })),
      };
    }),
    divisionFilters: sections.map(([label]) => ({ id: label, label })),
    attribution: {
      datasetLabel: 'EVA Atlas · Del nervio al movimiento',
      licenseName: 'MIT',
      licenseUrl: repoUrl + '/blob/main/LICENSE',
      repoUrl,
      note: 'Modelo paramétrico original para docencia. Las dimensiones y los tiempos están adaptados para el estudio.',
    },
  });
}

const axon = plate(
  'axon',
  'Axón mielinizado',
  'Cómo se regenera la señal en los nodos de Ranvier',
  [1.55, 0.65, 4.05],
  [
    [
      'Fibra periférica',
      [
        [
          'core',
          'Axoplasma',
          'Axoplasma',
          '#db864d',
          'El citoplasma del axón conduce corriente local bajo la mielina.',
          'Sigue el cilindro continuo entre los segmentos aislados.',
          'En una lesión axonal se puede perder la continuidad de la fibra.',
        ],
        [
          'tracks',
          'Microtúbulos axonales',
          'Microtubuli',
          '#ffcf73',
          'Estos polímeros de tubulina guían el transporte de orgánulos.',
          'Localiza los haces en el extremo abierto del axón.',
          'El transporte axonal mantiene las terminales alejadas del soma.',
        ],
      ],
    ],
    [
      'Aislamiento',
      [
        [
          'sheath',
          'Vaina de mielina periférica',
          'Vagina myelini',
          '#58aa9e',
          'Las células de Schwann enrollan membrana alrededor del axón y aumentan la resistencia de la membrana internodal.',
          'Observa las capas concéntricas en el corte.',
          'La desmielinización periférica puede reducir la velocidad de conducción.',
        ],
        [
          'internode',
          'Internodo de estudio',
          'Internodium',
          '#7bbcb1',
          'Entre dos nodos, la mielina reduce la capacitancia efectiva.',
          'Compara este segmento antes y después de perder el aislamiento.',
          'Si la corriente que llega al siguiente nodo es insuficiente, la conducción se bloquea.',
        ],
        [
          'nuclei',
          'Núcleos de células de Schwann',
          'Nuclei neurolemmocytorum',
          '#795d9c',
          'Cada célula mielinizante envuelve un solo internodo de una fibra periférica.',
          'Busca los núcleos alargados en la cara externa.',
          'Las células de Schwann participan en la reparación de nervios periféricos.',
        ],
      ],
    ],
    [
      'Conducción saltatoria',
      [
        [
          'node1',
          'Nodo de Ranvier proximal',
          'Nodus neurofibrae proximalis',
          '#be5044',
          'Los canales de Na⁺ dependientes de voltaje se concentran en el axolema nodal.',
          'Identifica la interrupción entre dos vainas.',
          'Las alteraciones nodales pueden interrumpir la conducción.',
        ],
        [
          'node2',
          'Nodo de Ranvier intermedio',
          'Nodus neurofibrae medius',
          '#be5044',
          'La corriente local lleva este nodo al umbral y se regenera el potencial de acción.',
          'Compara el pico de este nodo con el distal.',
          'El retraso entre picos informa sobre la velocidad de conducción.',
        ],
        [
          'node3',
          'Nodo de Ranvier distal',
          'Nodus neurofibrae distalis',
          '#be5044',
          'El potencial se regenera si la corriente procedente del nodo previo alcanza el umbral.',
          'En el modo de bloqueo falta el tercer pico completo.',
          'Un bloqueo de conducción puede producir debilidad.',
        ],
      ],
    ],
  ],
  [
    [
      'sheath',
      'Un estudio muestra conducción periférica muy lenta con axones conservados.',
      '¿Qué cubierta aislante conviene estudiar?',
      'La mielina permite que la corriente alcance el siguiente nodo con pocas pérdidas.',
    ],
    [
      'node3',
      'La señal llega al segundo nodo y se pierde en el internodo siguiente.',
      '¿Dónde falta la regeneración del tercer potencial?',
      'El nodo distal recibe una despolarización subumbral.',
    ],
  ]
);

const synapse = plate(
  'sinapsis',
  'Sinapsis química',
  'Del impulso presináptico a la respuesta al glutamato',
  [0.65, 0.35, 4.85],
  [
    [
      'Terminal presináptica',
      [
        [
          'bouton',
          'Botón presináptico',
          'Terminus presynapticus',
          '#d88763',
          'La despolarización de esta terminación abre canales de Ca²⁺.',
          'El corte muestra la maquinaria de liberación.',
          'Un fallo presináptico puede disminuir la señal aun con receptores intactos.',
        ],
        [
          'mito',
          'Mitocondrias',
          'Mitochondria',
          '#b65249',
          'Suministran ATP y contribuyen a regular el Ca²⁺ local.',
          'Distingue sus crestas internas.',
          'La actividad repetida exige energía para recuperar los gradientes iónicos.',
        ],
        [
          'reserve',
          'Vesículas de reserva',
          'Vesiculae synapticae',
          '#f2bc50',
          'Almacenan glutamato en el citoplasma del botón.',
          'Compara su posición con las vesículas de la zona activa.',
          'El reciclaje vesicular sostiene la transmisión repetida.',
        ],
      ],
    ],
    [
      'Zona activa',
      [
        [
          'calcium',
          'Canales de calcio presinápticos',
          'Canales calcii',
          '#368c91',
          'La entrada local de Ca²⁺ favorece la fusión de vesículas preparadas.',
          'Sigue el intervalo entre el impulso y la liberación.',
          'Con menos entrada de Ca²⁺ disminuye la probabilidad de liberación.',
        ],
        [
          'docked',
          'Vesículas listas para liberar',
          'Vesiculae synapticae',
          '#e9a425',
          'Estas vesículas se encuentran junto a la membrana presináptica.',
          'Observa su acercamiento a la membrana.',
          'Las proteínas SNARE participan en la fusión vesicular.',
        ],
      ],
    ],
    [
      'Recepción',
      [
        [
          'ampa',
          'Receptores AMPA',
          'Receptores glutamati',
          '#8266ae',
          'El glutamato abre canales catiónicos y genera una corriente neta de entrada cerca del reposo.',
          'Localiza los canales frente a la zona activa.',
          'Un potencial excitador aislado puede quedar por debajo del umbral.',
        ],
        [
          'spine',
          'Espina dendrítica',
          'Spina dendritica',
          '#61aba1',
          'La membrana de la espina recibe la señal excitadora.',
          'Distingue la cabeza del cuello de la espina.',
          'La forma de las espinas cambia con la plasticidad sináptica.',
        ],
      ],
    ],
  ],
  [
    [
      'calcium',
      'Un registro muestra llegada del impulso y muy poca exocitosis.',
      '¿Qué vía de entrada iónica inicia la fusión?',
      'El aumento local de Ca²⁺ activa el sensor vesicular de fusión.',
    ],
    [
      'ampa',
      'La liberación de glutamato es normal y falta el componente excitador rápido.',
      '¿Qué receptor postsináptico estudiarías?',
      'Los canales AMPA median gran parte de la respuesta rápida al glutamato.',
    ],
  ]
);

const junction = plate(
  'placa-motora',
  'Unión neuromuscular',
  'De la acetilcolina al potencial de acción muscular',
  [1.3, 1.75, 4.25],
  [
    [
      'Terminación motora',
      [
        [
          'motor',
          'Axón motor',
          'Axon motorius',
          '#dc9147',
          'Una rama de la motoneurona conduce el impulso hacia la placa motora.',
          'Sigue la ramificación hasta los botones.',
          'Una lesión de la motoneurona inferior puede causar atrofia por denervación.',
        ],
        [
          'terminals',
          'Botones motores',
          'Terminationes nervosae motoriae',
          '#edae59',
          'Los extremos presinápticos liberan acetilcolina en la hendidura.',
          'Distingue cada terminación del músculo subyacente.',
          'Una alteración de la liberación puede causar debilidad.',
        ],
        [
          'ach',
          'Vesículas de acetilcolina',
          'Vesiculae synapticae',
          '#ae613d',
          'Cada vesícula libera un cuanto de acetilcolina al fusionarse.',
          'Identifica las vesículas visibles en el corte de los botones.',
          'La reducción del contenido cuántico disminuye el potencial de placa.',
        ],
      ],
    ],
    [
      'Placa motora',
      [
        [
          'nachr',
          'Receptores nicotínicos musculares',
          'Receptores nicotinici',
          '#448f91',
          'La acetilcolina abre estos canales catiónicos en las crestas de los pliegues.',
          'Compara la amplitud de la respuesta con menos receptores disponibles.',
          'En la miastenia gravis son frecuentes los anticuerpos contra estos receptores.',
        ],
        [
          'folds',
          'Pliegues de unión',
          'Plicae junctionales',
          '#da796b',
          'La membrana muscular se invagina y aumenta la superficie postsináptica.',
          'Busca los surcos debajo de los botones.',
          'Los canales de Na⁺ en profundidad ayudan a iniciar el potencial muscular.',
        ],
      ],
    ],
    [
      'Fibra esquelética',
      [
        [
          'fiber',
          'Fibra muscular esquelética',
          'Fibra muscularis striata skeletalis',
          '#b85250',
          'Al alcanzarse el umbral, un potencial de acción se propaga por el sarcolema.',
          'Distingue el potencial local de placa del impulso propagado.',
          'Un potencial de placa insuficiente produce un fallo de transmisión.',
        ],
        [
          'fibrils',
          'Miofibrillas',
          'Myofibrillae',
          '#e99780',
          'Cada miofibrilla contiene sarcómeros dispuestos en serie.',
          'Localiza sus extremos en el corte de la fibra.',
          'La contracción necesita liberación de Ca²⁺ del retículo sarcoplásmico.',
        ],
      ],
    ],
  ],
  [
    [
      'nachr',
      'Una paciente con debilidad fluctuante presenta anticuerpos contra el canal postsináptico de acetilcolina.',
      '¿Qué estructura reconocen?',
      'En la miastenia con anticuerpos anti-AChR disminuye el margen de seguridad de la transmisión.',
    ],
    [
      'ach',
      'El impulso llega al botón, pero falla la fusión de los compartimentos que contienen acetilcolina.',
      '¿Qué compartimentos están afectados?',
      'Las vesículas sinápticas liberan acetilcolina por exocitosis.',
    ],
  ]
);

const sarcomere = plate(
  'sarcomero',
  'Sarcómero',
  'Deslizamiento de filamentos entre dos discos Z',
  [1.25, 1.5, 4.1],
  [
    [
      'Límites del sarcómero',
      [
        [
          'z-left',
          'Disco Z izquierdo',
          'Discus Z',
          '#825d91',
          'El disco Z ancla los filamentos finos y delimita un extremo del sarcómero.',
          'Compara la distancia entre ambos discos durante el ciclo.',
          'Las proteínas del disco Z transmiten tensión entre sarcómeros.',
        ],
        [
          'z-right',
          'Disco Z derecho',
          'Discus Z',
          '#825d91',
          'El segundo disco Z señala el inicio del siguiente sarcómero.',
          'Los discos se acercan de forma simétrica en este esquema.',
          'La desorganización de los discos Z se observa en algunas miopatías.',
        ],
      ],
    ],
    [
      'Filamentos finos',
      [
        [
          'thin-left',
          'Actina del lado izquierdo',
          'Filamentum tenue',
          '#429b9c',
          'El Ca²⁺ se une a la troponina C y permite que la tropomiosina exponga sitios de unión en la actina.',
          'Durante el acortamiento la actina se desplaza hacia la línea M.',
          'Sin Ca²⁺ citosólico suficiente disminuye la activación contráctil.',
        ],
        [
          'thin-right',
          'Actina del lado derecho',
          'Filamentum tenue',
          '#429b9c',
          'Los filamentos opuestos se deslizan en sentidos contrarios.',
          'Observa cómo disminuye la zona H sin acortarse la actina.',
          'Un defecto de las proteínas reguladoras puede alterar la fuerza.',
        ],
      ],
    ],
    [
      'Filamentos gruesos',
      [
        [
          'heads',
          'Cabezas de miosina',
          'Capita myosini',
          '#e8a247',
          'Las cabezas forman puentes con la actina y generan fuerza al cambiar de conformación.',
          'Sigue la tensión durante la contracción isométrica.',
          'La unión de ATP permite separar la miosina de la actina.',
        ],
        [
          'thick',
          'Filamentos de miosina',
          'Filamenta crassa',
          '#c85946',
          'Los filamentos gruesos bipolares determinan la longitud de la banda A.',
          'Comprueba que la banda A conserva su anchura.',
          'Alteraciones de la miosina pueden afectar la producción de fuerza.',
        ],
        [
          'middle',
          'Línea M',
          'Linea M',
          '#9a4e58',
          'Las proteínas de la línea M conectan los filamentos gruesos en el centro.',
          'Usa la línea M como referencia fija.',
          'La alineación de los filamentos favorece una transmisión uniforme de fuerza.',
        ],
      ],
    ],
  ],
  [
    [
      'heads',
      'En ausencia de ATP persiste la unión entre filamentos finos y gruesos.',
      '¿Qué componente debe unir ATP para separarse de la actina?',
      'La unión de ATP a la cabeza de miosina permite disociar el puente cruzado.',
    ],
    [
      'thick',
      'Durante una contracción con acortamiento, la banda A conserva su anchura.',
      '¿Qué estructura determina esta anchura?',
      'La banda A abarca toda la longitud de los filamentos gruesos.',
    ],
  ]
);

export const NEUROMUSCULAR = [axon, synapse, junction, sarcomere];
