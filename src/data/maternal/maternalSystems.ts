import { buildCompactSystem } from '../systemBuilder';

export const PLACENTA_SYSTEM = buildCompactSystem({
  id: 'placenta',
  macroSystemId: 'materno-fetal',
  prefix: 'pla',
  firestoreRegion: 'materno-fetal',
  name: 'Placenta y Cordón Umbilical',
  shortName: 'Placenta',
  tagline: 'Placa coriónica/basal, amnios y 3 vasos umbilicales',
  description: '7 estructuras materno-fetales (HuBMAP HRA CC BY 4.0): placa coriónica, placa basal, amnios, vasos placentarios, cordón umbilical, vena y dos arterias umbilicales.',
  accentHex: '#b85c6b',
  modelUrl: '/models/placenta.glb',
  canonicalSize: 3.1,
  animation: { id: 'placental-exchange', label: 'Intercambio', activeLabel: 'Intercambio materno-fetal activo', tooltip: 'Muestra sangre oxigenada (vena) y desoxigenada (arterias umbilicales)' },
  keyPointsTitle: 'Fisiología Placentaria',
  regions: {
    placas: { label: 'Placas y Amnios', color: '#c4727c', division: 'Placenta' },
    cordon: { label: 'Cordón y Vasos Umbilicales', color: '#c24844', division: 'Circulación fetal' },
  },
  specs: [
    { meshId: 'chorionic-plate', fma: 'FMA83929', es: 'Placa coriónica (cara fetal)', la: 'Lamina chorionica', regionKey: 'placas', subgroup: 'Discos y membranas', typeLabel: 'Componente fetal', color: '#c97e86', desc: 'Cara fetal lisa donde se inserta el cordón umbilical y se ramifican los vasos coriónicos.', keyPoints: ['Derivada del trofoblasto y mesodermo extraembrionario'], pearl: 'La placenta humana es hemocorial: las vellosidades fetales se bañan en sangre materna.' },
    { meshId: 'basal-plate', fma: 'FMA83930', es: 'Placa basal (cara materna / decidua)', la: 'Lamina basalis', regionKey: 'placas', subgroup: 'Discos y membranas', typeLabel: 'Componente materno', color: '#a34f58', desc: 'Cara materna rugosa dividida en 15–20 cotiledones formados por la decidua basal.', keyPoints: ['Revisar integridad de cotiledones tras el alumbramiento'], pearl: 'La retención de un cotiledón provoca hemorragia postparto tardía; invasión miometrial = placenta accreta.' },
    { meshId: 'amnion', fma: 'FMA85543', es: 'Amnios (membrana amniótica)', la: 'Amnion', regionKey: 'placas', subgroup: 'Discos y membranas', typeLabel: 'Membrana fetal', color: '#c4d4d8', roughness: 0.35, desc: 'Membrana interna delgada que recubre el cordón y contiene el líquido amniótico protector.', keyPoints: ['Amortigua impactos y permite desarrollo pulmonar fetal'], pearl: 'El oligohidramnios severo causa secuencia de Potter (hipoplasia pulmonar).' },
    { meshId: 'placental-vessels', fma: 'UBERON:0001988', es: 'Vasos coriónicos placentarios', la: 'Vasa placentaria', regionKey: 'cordon', subgroup: 'Red vascular', typeLabel: 'Vasos fetales', color: '#b55664', animRole: 'placental-vessel', animOrder: 1, desc: 'Red arbórea superficial de arterias y venas sobre la placa coriónica que penetra en las vellosidades.', keyPoints: ['Barrera placentaria impide mezcla directa de sangre materna y fetal'], pearl: 'La rotura de vasos fetales previos al cérvix se denomina vasa previa.' },
    { meshId: 'umbilical-cord', fma: 'FMA85542', es: 'Cordón umbilical (gelatina de Wharton)', la: 'Funiculus umbilicalis', regionKey: 'cordon', subgroup: 'Cordón', typeLabel: 'Estructura conectora', color: '#dfcfc4', roughness: 0.45, desc: 'Rodeado de gelatina de Wharton que protege los 3 vasos umbilicales contra compresión.', keyPoints: ['Regla AVA: 2 Arterias + 1 Vena'], pearl: 'Una arteria umbilical única se asocia con mayor riesgo de anomalías renales o cromosómicas fetales.' },
    { meshId: 'umbilical-vein', fma: 'FMA70824', es: 'Vena umbilical (sangre OXIGENADA)', la: 'Vena umbilicalis', regionKey: 'cordon', subgroup: 'Cordón', typeLabel: 'Vena fetal (O₂ alta)', color: '#c24844', animRole: 'placental-vessel', animOrder: 2, desc: 'Única vena del cordón: transporta sangre rica en O₂ y nutrientes desde la placenta hacia el feto (conducto venoso).', keyPoints: ['Lleva sangre OXIGENADA hacia el feto', 'Se oblitera al nacer → ligamento redondo del hígado'], pearl: 'En el cordón la vena lleva sangre roja oxigenada (inverso al adulto sistémico).' },
    { meshId: 'umbilical-arteries', fma: 'FMA70825', es: 'Arterias umbilicales (2, desoxigenadas)', la: 'Arteriae umbilicales', regionKey: 'cordon', subgroup: 'Cordón', typeLabel: 'Arterias fetales (CO₂)', color: '#4d7399', animRole: 'placental-vessel', animOrder: 0, desc: 'Par de arterias enrolladas que devuelven sangre desoxigenada y desechos desde las ilíacas internas fetales a la placenta.', keyPoints: ['2 arterias con sangre DESOXIGENADA', 'Se obliteran → ligamentos umbilicales mediales'], pearl: 'La regla mnemotécnica «2A + 1V = AVA» se verifica al cortar el cordón en sala de partos.' },
  ],
  cameraPresets: [
    { id: 'fetal', label: 'Cara fetal (cordón/vasos)', shortLabel: 'Fetal', position: [0.3, 1.8, 4.7], target: [0, 0, 0] },
    { id: 'materna', label: 'Cara materna (basal)', shortLabel: 'Materna', position: [0, -3.5, 3.5], target: [0, 0, 0] },
    { id: 'lateral', label: 'Perfil del cordón', shortLabel: 'Perfil', position: [5.0, 0.3, 0.4], target: [0, 0, 0] },
  ],
  guidedTour: [
    { id: 'pl-1', title: 'Cordón Umbilical: 2A + 1V', subtitle: 'Parada 1 de 2 · Circulación fetal', description: 'La vena umbilical lleva O₂ al feto; las 2 arterias regresan CO₂ a la placenta.', presetId: 'fetal', focusMeshId: 'umbilical-cord', highlightMeshIds: ['umbilical-cord', 'umbilical-vein', 'umbilical-arteries'], studyTip: 'Pulsa «Intercambio» para visualizar el flujo fetal.' },
    { id: 'pl-2', title: 'Placa Fetal vs Materna', subtitle: 'Parada 2 de 2 · Alumbramiento', description: 'La placa coriónica mira al feto y la placa basal (cotiledones) al útero.', presetId: 'materna', focusMeshId: 'basal-plate', highlightMeshIds: ['basal-plate', 'chorionic-plate'], studyTip: 'Tras el parto siempre se inspecciona que la cara materna esté íntegra.' },
  ],
  clinicalQuestions: [
    { id: 'plq-1', targetMeshId: 'umbilical-vein', regionKey: 'cordon', vignette: 'Al examinar un cordón umbilical recién cortado en el parto se cuentan 3 luces vasculares (AVA).', question: '¿Qué vaso del cordón transporta sangre OXIGENADA desde la placenta al feto?', options: [{ meshId: 'umbilical-vein', label: 'Vena umbilical (1)' }, { meshId: 'umbilical-arteries', label: 'Arterias umbilicales (2)' }, { meshId: 'amnion', label: 'Amnios' }, { meshId: 'basal-plate', label: 'Placa basal' }], explanation: 'La vena umbilical única lleva sangre oxigenada y luego se oblitera formando el ligamento redondo hepático.' },
  ],
  divisionFilters: [
    { id: 'Placenta', label: 'Placas' },
    { id: 'Circulación fetal', label: 'Cordón/Vasos' },
  ],
  attribution: {
    datasetLabel: 'HuBMAP HRA Placenta (CC BY 4.0)',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    repoUrl: 'https://github.com/organui/organui',
    note: '7 estructuras placentarias y vasculares umbilicales del Human Reference Atlas.',
  },
});

export const BREAST_SYSTEM = buildCompactSystem({
  id: 'mama',
  macroSystemId: 'materno-fetal',
  prefix: 'mam',
  firestoreRegion: 'materno-fetal',
  name: 'Glándula Mamaria Bilateral',
  shortName: 'Mama',
  tagline: 'Lóbulos, conductos galactóforos y ligamentos de Cooper',
  description: '16 estructuras mamarias bilaterales (HuBMAP HRA CC BY 4.0): lóbulos secretores, conductos/senos galactóforos, ligamentos suspensorios de Cooper, tejido adiposo, aréola, tubérculos de Montgomery y pezón.',
  accentHex: '#c98882',
  modelUrl: '/models/breast.glb',
  canonicalSize: 3.4,
  animation: { id: 'placental-exchange', label: 'Lactogénesis', activeLabel: 'Drenaje galactóforo activo', tooltip: 'Resalta lóbulos secretores y conductos hacia el pezón' },
  keyPointsTitle: 'Anatomía y Drenaje Mamario',
  regions: {
    glandula: { label: 'Lóbulos y Conductos Galactóforos', color: '#c97882', division: 'Parénquima' },
    soporte: { label: 'Cooper, Grasa y Areola', color: '#dfc09e', division: 'Sostén y piel' },
  },
  specs: (['left', 'right'] as const).flatMap((side) => {
    const lat = side === 'left' ? 'izquierda' : 'derecha';
    const latEn = side === 'left' ? 'izquierdo' : 'derecho';
    return [
      { meshId: `${side}-mammary-lobes`, fma: 'FMA58096', es: `Lóbulos mamarios (${lat})`, la: 'Lobi glandulae mammariae', regionKey: 'glandula', subgroup: `Mama ${lat}`, typeLabel: 'Glándula tubuloalveolar', laterality: latEn as 'izquierdo' | 'derecho', color: '#c97882', animRole: 'gland' as const, animOrder: 0, desc: '15–20 lóbulos glandulares estimulados por estrógenos (conductos), progesterona (alvéolos), prolactina (leche) y oxitocina (eyección).', keyPoints: ['~75 % del drenaje linfático va a ganglios axilares (nivel I–III)'], pearl: 'El cuadrante superolateral (cola de Spence) concentra la mayor cantidad de tejido glandular y de neoplasias.' },
      { meshId: `${side}-main-lactiferous-ducts`, fma: 'FMA58100', es: `Conductos galactóforos (${lat})`, la: 'Ductus lactiferi', regionKey: 'glandula', subgroup: `Mama ${lat}`, typeLabel: 'Conductos excretores', laterality: latEn as 'izquierdo' | 'derecho', color: '#b55c68', animRole: 'duct' as const, animOrder: 1, desc: 'Conducen la leche desde los lobulillos hacia el pezón.', keyPoints: ['15–20 conductos principales'], pearl: 'Los papilomas intraductales causan secreción sanguinolenta unilateral.' },
      { meshId: `${side}-main-lactiferous-sinuses`, fma: 'FMA58101', es: `Senos galactóforos (${lat})`, la: 'Sinus lactiferi', regionKey: 'glandula', subgroup: `Mama ${lat}`, typeLabel: 'Dilatación ductal', laterality: latEn as 'izquierdo' | 'derecho', color: '#a34c58', animRole: 'duct' as const, animOrder: 2, desc: 'Dilataciones subareolares donde se acumula la leche previa a la succión.', keyPoints: ['Ubicados bajo la aréola'], pearl: 'La obstrucción en lactancia favorece la mastitis.' },
      { meshId: `${side}-suspensory-ligaments`, fma: 'FMA58102', es: `Ligamentos de Cooper (${lat})`, la: 'Ligg. suspensoria mammaria', regionKey: 'soporte', subgroup: `Mama ${lat}`, typeLabel: 'Sostén fibroso', laterality: latEn as 'izquierdo' | 'derecho', color: '#dfd0b4', desc: 'Tabiques fibrosos desde la dermis hasta la fascia pectoral que sostienen el parénquima.', keyPoints: ['Sostén estructural'], pearl: 'Su tracción por un tumor invasivo produce retracción de la piel («piel de naranja» por edema linfático).' },
      { meshId: `${side}-fat`, fma: 'FMA58104', es: `Tejido adiposo mamario (${lat})`, la: 'Corpus adiposum mammae', regionKey: 'soporte', subgroup: `Mama ${lat}`, typeLabel: 'Estroma adiposo', laterality: latEn as 'izquierdo' | 'derecho', color: '#ebd39a', desc: 'Envuelve los lóbulos determinando gran parte del volumen mamario.', keyPoints: ['Menor proporción en lactancia'], pearl: 'Determina la densidad en mamografía.' },
      { meshId: `${side}-areola`, fma: 'FMA58098', es: `Aréola (${lat})`, la: 'Areola mammae', regionKey: 'soporte', subgroup: `Mama ${lat}`, typeLabel: 'Piel pigmentada', laterality: latEn as 'izquierdo' | 'derecho', color: '#b57b72', desc: 'Área pigmentada perimamilar con músculo liso circular y radial.', keyPoints: ['Se oscurece en el embarazo'], pearl: 'La enfermedad de Paget causa lesión eccematosa unilateral persistente del complejo aréola-pezón.' },
      { meshId: `${side}-areolar-tubercles`, fma: 'FMA58106', es: `Tubérculos de Montgomery (${lat})`, la: 'Glandulae areolares', regionKey: 'soporte', subgroup: 'Anexos', typeLabel: 'Glándula sebácea', laterality: latEn as 'izquierdo' | 'derecho', color: '#9e6860', desc: 'Glándulas sebáceas modificadas que lubrican y protegen la aréola durante la lactancia.', keyPoints: ['Secretan lípidos antibacterianos'], pearl: 'Se hacen prominentes como signo temprano de gestación.' },
      { meshId: `${side}-nipple`, fma: 'FMA58099', es: `Pezón (${lat})`, la: 'Papilla mammaria', regionKey: 'soporte', subgroup: `Mama ${lat}`, typeLabel: 'Desembocadura ductal', laterality: latEn as 'izquierdo' | 'derecho', color: '#915852', desc: 'Prominencia donde desembocan los conductos galactóforos (dermatoma T4).', keyPoints: ['Dermatoma T4'], pearl: 'La retracción nueva del pezón es un signo de alerta clínica.' },
    ];
  }),
  cameraPresets: [
    { id: 'anterior', label: 'Vista frontal bilateral', shortLabel: 'Anterior', position: [0, 0.15, 5.2], target: [0, 0, 0] },
    { id: 'oblicua', label: 'Lóbulos y conductos', shortLabel: 'Oblicua', position: [3.4, 0.8, 3.8], target: [0, 0, 0] },
    { id: 'lateral', label: 'Perfil (Cooper)', shortLabel: 'Lateral', position: [5.0, 0.1, 0.4], target: [0, 0, 0] },
  ],
  guidedTour: [
    { id: 'ma-1', title: 'Lóbulos y Conductos Galactóforos', subtitle: 'Parada 1 de 2 · Lactancia', description: 'Prolactina produce la leche; oxitocina contrae las células mioepiteliales para eyectarla.', presetId: 'oblicua', focusMeshId: 'left-mammary-lobes', highlightMeshIds: ['left-mammary-lobes', 'left-main-lactiferous-ducts', 'left-main-lactiferous-sinuses'], studyTip: 'Usa Rayos X para transparentar el tejido adiposo y ver toda la red ductal.' },
    { id: 'ma-2', title: 'Ligamentos de Cooper y Dermatoma T4', subtitle: 'Parada 2 de 2 · Clínica mamaria', description: 'Los ligamentos suspensorios conectan la fascia pectoral con la piel.', presetId: 'anterior', focusMeshId: 'left-suspensory-ligaments', highlightMeshIds: ['left-suspensory-ligaments', 'left-nipple'], studyTip: 'Drenaje linfático principal: ganglios axilares (>75 %).' },
  ],
  clinicalQuestions: [
    { id: 'maq-1', targetMeshId: 'left-suspensory-ligaments', regionKey: 'soporte', vignette: 'Al examen físico se detecta hoyuelo cutáneo localizado al elevar ambos brazos.', question: '¿Qué estructura fibrosa traccionada por una neoplasia invasiva causa retracción cutánea?', options: [{ meshId: 'left-suspensory-ligaments', label: 'Ligamentos de Cooper' }, { meshId: 'left-fat', label: 'Tejido adiposo' }, { meshId: 'left-areolar-tubercles', label: 'Tubérculos de Montgomery' }, { meshId: 'left-nipple', label: 'Pezón' }], explanation: 'Los ligamentos suspensorios de Cooper anclan la dermis a la fascia profunda.' },
  ],
  divisionFilters: [
    { id: 'Parénquima', label: 'Lóbulos/Conductos' },
    { id: 'Sostén y piel', label: 'Cooper/Piel' },
  ],
  attribution: {
    datasetLabel: 'HuBMAP HRA Breast (CC BY 4.0)',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    repoUrl: 'https://github.com/organui/organui',
    note: '16 estructuras mamarias bilaterales del Human Reference Atlas.',
  },
});
