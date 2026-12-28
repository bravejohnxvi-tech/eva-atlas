import { buildCompactSystem } from '../systemBuilder';

export const CELL_SYSTEM = buildCompactSystem({
  id: 'celula',
  macroSystemId: 'histologia',
  prefix: 'cel',
  firestoreRegion: 'histologia',
  name: 'Célula Humana Eucariota (3D)',
  shortName: 'Célula',
  tagline: 'Núcleo, mitocondrias, RER, REL, Golgi y lisosomas',
  description: '15 organelas esenciales en corte anatómico 3D esquemático (CC0 1.0): membrana plasmática, microvellosidades, núcleo, nucléolo, cromatina, RER/REL, Golgi, vesículas, lisosomas, mitocondrias, peroxisomas, ribosomas, centrosoma y microtúbulos.',
  accentHex: '#6e5f9e',
  modelUrl: '/models/cell.glb',
  canonicalSize: 3.1,
  animation: { id: 'cellular-activity', label: 'Metabolismo', activeLabel: 'Síntesis y transporte intracelular', tooltip: 'Cascada: Núcleo → RER → Golgi → Vesículas y energía mitocondrial' },
  keyPointsTitle: 'Biología Celular Médica',
  regions: {
    cubierta: { label: 'Membrana y Citoesqueleto', color: '#cf8c88', division: 'Estructura' },
    nucleo: { label: 'Núcleo y Genoma', color: '#7a5fa8', division: 'Información' },
    sintesis: { label: 'Sistema Endomembranoso', color: '#508bc3', division: 'Síntesis' },
    energia: { label: 'Energía y Degradación', color: '#c47c48', division: 'Metabolismo' },
  },
  specs: [
    { meshId: 'plasma-membrane', fma: 'GO:0005886', es: 'Membrana plasmática', la: 'Membrana cellularis', regionKey: 'cubierta', subgroup: 'Cubierta', typeLabel: 'Bicapa lipídica', color: '#e6a19a', roughness: 0.42, desc: 'Bicapa fosfolipídica con colesterol y proteínas integrales que actúa como barrera selectiva y plataforma de señalización.', keyPoints: ['Colesterol regula fluidez', 'Bombas Na⁺/K⁺ ATPasa'], pearl: 'Defectos en canales de Cl⁻ (CFTR) de la membrana apical producen fibrosis quística.' },
    { meshId: 'microvilli', fma: 'GO:0005902', es: 'Microvellosidades', la: 'Microvilli', regionKey: 'cubierta', subgroup: 'Cubierta', typeLabel: 'Especialización apical', color: '#d1847e', desc: 'Proyecciones apicales sostenidas por filamentos de actina que multiplican la superficie absortiva (enterocitos, túbulo proximal renal).', keyPoints: ['Eje interno de actina (no microtúbulos)', 'Borde en cepillo'], pearl: 'No confundir con cilios (eje 9+2 de microtúbulos y movilidad activa).' },
    { meshId: 'centrosome', fma: 'GO:0005813', es: 'Centrosoma (centriolos)', la: 'Centrosoma', regionKey: 'cubierta', subgroup: 'Citoesqueleto', typeLabel: 'Organela no membranosa', color: '#d4a652', animRole: 'organelle', animOrder: 2, desc: 'Centro organizador de microtúbulos compuesto por dos centriolos (9 tripletes + 0); arma el huso mitótico.', keyPoints: ['Organización 9×3', 'Base de cilios y flagelos'], pearl: 'Fundamental en la segregación cromosómica durante la mitosis.' },
    { meshId: 'microtubules', fma: 'GO:0005874', es: 'Microtúbulos', la: 'Microtubuli', regionKey: 'cubierta', subgroup: 'Citoesqueleto', typeLabel: 'Polímero de tubulina', color: '#8ea8b5', desc: 'Cilindros huecos de α/β-tubulina que actúan como rieles para kinesina (anterógrado) y dineína (retrógrado).', keyPoints: ['Kinesina (+ distal) · Dineína (− proximal)', 'Blanco de vincristina, paclitaxel y colchicina'], pearl: 'El síndrome de Kartagener se debe a defectos en los brazos de dineína (cilios inmóviles, bronquiectasias e infertilidad).' },
    { meshId: 'nuclear-envelope', fma: 'GO:0005635', es: 'Envoltura nuclear', la: 'Nucleolemma', regionKey: 'nucleo', subgroup: 'Núcleo', typeLabel: 'Doble membrana', color: '#896bb7', animRole: 'organelle', animOrder: 0, desc: 'Doble bicapa lipídica con poros nucleares (complejo NPC) reforzada internamente por láminas nucleares.', keyPoints: ['Poros nucleares selectivos', 'Continua con el RER'], pearl: 'Mutaciones en la lámina A causan progeria (síndrome de Hutchinson-Gilford).' },
    { meshId: 'nucleolus', fma: 'GO:0005730', es: 'Nucléolo', la: 'Nucleolus', regionKey: 'nucleo', subgroup: 'Núcleo', typeLabel: 'Fábrica ribosómica', color: '#4b317e', animRole: 'organelle', animOrder: 0, desc: 'Zona intranuclear sin membrana donde se transcribe ARNr y se ensamblan las subunidades ribosómicas.', keyPoints: ['Prominente en células con alta síntesis proteica'], pearl: 'Nucléolos agrandados son hallazgo citológico frecuente en neoplasias malignas.' },
    { meshId: 'chromatin', fma: 'GO:0000785', es: 'Cromatina (eucromatina/heterocromatina)', la: 'Chromatina', regionKey: 'nucleo', subgroup: 'Núcleo', typeLabel: 'ADN + histonas', color: '#c199df', animRole: 'organelle', animOrder: 0, desc: 'Eucromatina laxa (transcripcionalmente activa) y heterocromatina condensada (silenciada).', keyPoints: ['Nucleosomas: ADN enrollado en histonas H2A/H2B/H3/H4'], pearl: 'La acetilación de histonas abre la cromatina y activa la transcripción.' },
    { meshId: 'rough-er', fma: 'GO:0005791', es: 'Retículo endoplasmático rugoso (RER)', la: 'Reticulum endoplasmicum granulosum', regionKey: 'sintesis', subgroup: 'Endomembranas', typeLabel: 'Síntesis proteica', color: '#508bc3', animRole: 'organelle', animOrder: 1, desc: 'Cubierto de ribosomas; sintetiza proteínas de secreción, de membrana y enzimas lisosomales, iniciando la N-glicosilación.', keyPoints: ['N-glicosilación y plegamiento', 'Cuerpos de Nissl en neuronas = RER'], pearl: 'Muy desarrollado en células plasmáticas (anticuerpos) y acinares pancreáticas.' },
    { meshId: 'smooth-er', fma: 'GO:0005790', es: 'Retículo endoplasmático liso (REL)', la: 'Reticulum endoplasmicum agranulosum', regionKey: 'sintesis', subgroup: 'Endomembranas', typeLabel: 'Lípidos y detoxificación', color: '#6ba89f', animRole: 'organelle', animOrder: 1, desc: 'Síntesis de esteroides/fosfolípidos, detoxificación hepática (citocromo P450) y reservorio de Ca²⁺.', keyPoints: ['Abundante en hepatocitos y corteza adrenal', 'Almacén de calcio en músculo (RS)'], pearl: 'Inducido por fármacos como fenobarbital y alcohol crónico.' },
    { meshId: 'ribosomes', fma: 'GO:0005840', es: 'Ribosomas (80S)', la: 'Ribosomata', regionKey: 'sintesis', subgroup: 'Endomembranas', typeLabel: 'Traducción ARNm', color: '#3b6a9c', animRole: 'organelle', animOrder: 1, desc: 'Complejos ribonucleoproteicos (60S + 40S) encargados de traducir el ARNm a cadenas polipeptídicas.', keyPoints: ['Libres (proteínas citosólicas) o unidos al RER'], pearl: 'Los antibióticos selectivos atacan los ribosomas bacterianos 70S respetando los 80S humanos.' },
    { meshId: 'golgi-apparatus', fma: 'GO:0005794', es: 'Aparato de Golgi', la: 'Complexus golgiensis', regionKey: 'sintesis', subgroup: 'Endomembranas', typeLabel: 'Clasificación y empaque', color: '#d49d3b', animRole: 'organelle', animOrder: 2, desc: 'Modifica (O-glicosilación), etiqueta con manosa-6-fosfato (para lisosomas) y empaqueta proteínas en vesículas.', keyPoints: ['Cara cis (recibe del RER) → cara trans (exporta)'], pearl: 'El defecto en la señal manosa-6-fosfato provoca la enfermedad de células I (inclusión).' },
    { meshId: 'vesicles', fma: 'GO:0031982', es: 'Vesículas secretoras y de transporte', la: 'Vesiculae', regionKey: 'sintesis', subgroup: 'Endomembranas', typeLabel: 'Transporte intracelular', color: '#e0b868', animRole: 'organelle', animOrder: 3, desc: 'Cubiertas por COPI (retrógrado), COPII (anterógrado RER→Golgi) y clatrina (endocitosis).', keyPoints: ['COPII adelante · COPI atrás · Clatrina endocitosis'], pearl: 'Exocitosis regulada en neuronas y glándulas endocrinas.' },
    { meshId: 'lysosomes', fma: 'GO:0005764', es: 'Lisosomas', la: 'Lysosomata', regionKey: 'energia', subgroup: 'Degradación y ATP', typeLabel: 'Digestión celular', color: '#b5564c', animRole: 'organelle', animOrder: 3, desc: 'Bolsas ácidas (pH ~4.8, bomba H⁺) con hidrolasas que degradan macromoléculas y organelas viejas (autofagia).', keyPoints: ['pH ácido mantenido por ATPasa de protones'], pearl: 'Su deficiencia enzimática genera tesaurismosis (Gaucher, Tay-Sachs, Niemann-Pick).' },
    { meshId: 'mitochondria', fma: 'GO:0005739', es: 'Mitocondrias', la: 'Mitochondria', regionKey: 'energia', subgroup: 'Degradación y ATP', typeLabel: 'Central energética ATP', color: '#c46c3e', animRole: 'organelle', animOrder: 2, desc: 'Doble membrana con ADN circular propio de herencia materna; sede del ciclo de Krebs, β-oxidación, fosforilación oxidativa y apoptosis (citocromo c).', keyPoints: ['Herencia materna (ADNmt)', 'Liberación de citocromo c activa apoptosis'], pearl: 'Las miopatías mitocondriales muestran «fibras rojas rasgadas» en biopsia.' },
    { meshId: 'peroxisomes', fma: 'GO:0005777', es: 'Peroxisomas', la: 'Peroxysomata', regionKey: 'energia', subgroup: 'Degradación y ATP', typeLabel: 'Oxidación lipídica', color: '#7a9e6a', animRole: 'organelle', animOrder: 3, desc: 'Oxidan ácidos grasos de cadena muy larga (VLCFA) y detoxifican H₂O₂ mediante catalasa.', keyPoints: ['Enzima marcadora: catalasa'], pearl: 'Su ausencia provoca el síndrome de Zellweger con acumulación de VLCFA.' },
  ],
  cameraPresets: [
    { id: 'oblicua', label: 'Corte 3D oblicuo', shortLabel: 'Oblicua', position: [3.2, 2.2, 4.1], target: [0, 0, 0] },
    { id: 'superior', label: 'Interior citoplasmático', shortLabel: 'Superior', position: [0, 5.0, 1.4], target: [0, 0, 0] },
    { id: 'nucleo', label: 'Núcleo, RER y Golgi', shortLabel: 'Núcleo', position: [1.5, 1.4, 2.4], target: [0, 0.1, 0] },
  ],
  guidedTour: [
    { id: 'cl-1', title: 'Núcleo y Expresión Génica', subtitle: 'Parada 1 de 3 · ADN → ARN', description: 'La cromatina y el nucléolo dirigen la síntesis proteica enviando ARNm por los poros nucleares.', presetId: 'nucleo', focusMeshId: 'nuclear-envelope', highlightMeshIds: ['nuclear-envelope', 'nucleolus', 'chromatin'], studyTip: 'Pulsa «Metabolismo» para seguir la ruta Núcleo → RER → Golgi → Vesículas.' },
    { id: 'cl-2', title: 'Ruta Secretora (RER → Golgi)', subtitle: 'Parada 2 de 3 · Empaque y señalización', description: 'El RER sintetiza y glicosila proteínas; el Golgi las etiqueta y envía en vesículas.', presetId: 'oblicua', focusMeshId: 'golgi-apparatus', highlightMeshIds: ['rough-er', 'golgi-apparatus', 'vesicles'], studyTip: 'La enfermedad de células I ocurre por fallo en manosa-6-fosfato.' },
    { id: 'cl-3', title: 'Mitocondrias y Lisosomas', subtitle: 'Parada 3 de 3 · Energía y reciclaje', description: 'Las mitocondrias generan ATP y regulan apoptosis; los lisosomas degradan desechos.', presetId: 'superior', focusMeshId: 'mitochondria', highlightMeshIds: ['mitochondria', 'lysosomes', 'peroxisomes'], studyTip: 'El ADN mitocondrial se hereda exclusivamente por vía materna.' },
  ],
  clinicalQuestions: [
    { id: 'clq-1', targetMeshId: 'golgi-apparatus', regionKey: 'sintesis', vignette: 'Recién nacido con rasgos faciales toscos, retraso motor e inclusiones citoplasmáticas por hidrolasas enviadas fuera de la célula (enfermedad de células I).', question: '¿Qué organela añade la etiqueta manosa-6-fosfato para dirigir enzimas al lisosoma?', options: [{ meshId: 'golgi-apparatus', label: 'Aparato de Golgi' }, { meshId: 'mitochondria', label: 'Mitocondria' }, { meshId: 'smooth-er', label: 'REL' }, { meshId: 'microtubules', label: 'Microtúbulos' }], explanation: 'El aparato de Golgi fosforila residuos de manosa para enviar enzimas ácidas hacia los lisosomas.' },
    { id: 'clq-2', targetMeshId: 'mitochondria', regionKey: 'energia', vignette: 'Un árbol genealógico muestra una enfermedad muscular transmitida por todas las madres afectadas a todos sus hijos, nunca por los padres.', question: '¿Qué organela contiene ADN circular propio de herencia materna?', options: [{ meshId: 'mitochondria', label: 'Mitocondrias' }, { meshId: 'lysosomes', label: 'Lisosomas' }, { meshId: 'peroxisomes', label: 'Peroxisomas' }, { meshId: 'centrosome', label: 'Centrosoma' }], explanation: 'Las mitocondrias del cigoto provienen exclusivamente del ovocito.' },
    { id: 'clq-3', targetMeshId: 'peroxisomes', regionKey: 'energia', vignette: 'Lactante con hipotonía grave, hepatomegalia y niveles muy elevados de ácidos grasos de cadena muy larga (VLCFA).', question: '¿Qué organela con enzima catalasa oxida los VLCFA?', options: [{ meshId: 'peroxisomes', label: 'Peroxisomas' }, { meshId: 'ribosomes', label: 'Ribosomas' }, { meshId: 'microvilli', label: 'Microvellosidades' }, { meshId: 'nucleolus', label: 'Nucléolo' }], explanation: 'El síndrome de Zellweger impide la biogénesis de peroxisomas funcionales.' },
  ],
  divisionFilters: [
    { id: 'Información', label: 'Núcleo' },
    { id: 'Síntesis', label: 'RER/Golgi' },
    { id: 'Metabolismo', label: 'ATP/Lisosomas' },
  ],
  attribution: {
    datasetLabel: 'OrganUI Cell (geometría esquemática original CC0)',
    licenseName: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    repoUrl: 'https://github.com/organui/organui',
    note: '15 organelas celulares en corte anatómico 3D (dominio público CC0).',
  },
});

export const LIVER_LOBULE_SYSTEM = buildCompactSystem({
  id: 'lobulillo',
  macroSystemId: 'histologia',
  prefix: 'lob',
  firestoreRegion: 'histologia',
  name: 'Lobulillo Hepático (Histología 3D)',
  shortName: 'Lobulillo',
  tagline: 'Zonas metabólicas I–III, sinusoides, Kupffer y tríada portal',
  description: '11 componentes microanatómicos del lobulillo hepático clásico (CC0 1.0): vena central, zonas periportal/media/centrolobulillar, sinusoides, células de Kupffer y tríada portal completa.',
  accentHex: '#a75851',
  modelUrl: '/models/liver-lobule.glb',
  canonicalSize: 3.1,
  animation: { id: 'cellular-activity', label: 'Flujo zonal', activeLabel: 'Flujo sinusoidal Zona I → Zona III', tooltip: 'Muestra el gradiente de oxígeno desde la tríada portal hacia la vena central' },
  keyPointsTitle: 'Zonificación Hepática (I–III)',
  regions: {
    zonas: { label: 'Hepatocitos (Zonas I–III)', color: '#a75851', division: 'Parénquima' },
    sinusoides: { label: 'Sinusoides, Kupffer y Vena Central', color: '#649bba', division: 'Microcirculación' },
    triada: { label: 'Tríada Portal Periférica', color: '#7868a8', division: 'Tríada portal' },
  },
  specs: [
    { meshId: 'central-vein', fma: 'FMA15753', es: 'Vena centrolobulillar (terminal)', la: 'Vena centralis', regionKey: 'sinusoides', subgroup: 'Salida venosa', typeLabel: 'Vena', color: '#649bba', animRole: 'vein', animOrder: 3, desc: 'Recoge la sangre sinusoidal del lobulillo hexagonal y drena hacia las venas suprahepáticas.', keyPoints: ['Centro del lobulillo clásico'], pearl: 'Congestionada en insuficiencia cardíaca derecha («hígado en nuez moscada»). ' },
    { meshId: 'periportal-hepatocytes', fma: 'FMA63167', es: 'Hepatocitos Zona I (periportal)', la: 'Zona I periportalis', regionKey: 'zonas', subgroup: 'Zonas de Rappaport', typeLabel: 'Zona más oxigenada', color: '#9b5a53', animRole: 'organelle', animOrder: 0, desc: 'Primera zona en recibir sangre rica en O₂ y toxinas directas. Gluconeogénesis, β-oxidación y síntesis de bilis.', keyPoints: ['Más afectada en hepatitis viral e intoxicación por fósforo'], pearl: 'Última zona en morir ante isquemia y primera en regenerarse.' },
    { meshId: 'midzonal-hepatocytes', fma: 'FMA63167', es: 'Hepatocitos Zona II (media)', la: 'Zona II intermedia', regionKey: 'zonas', subgroup: 'Zonas de Rappaport', typeLabel: 'Zona intermedia', color: '#ac6a62', animRole: 'organelle', animOrder: 1, desc: 'Transición metabólica entre el ambiente oxigenado periportal y el hipóxico pericentral.', keyPoints: ['Afectación típica en fiebre amarilla'], pearl: 'Equilibra vías oxidativas y de biotransformación.' },
    { meshId: 'centrilobular-hepatocytes', fma: 'FMA63167', es: 'Hepatocitos Zona III (centrolobulillar)', la: 'Zona III pericentralis', regionKey: 'zonas', subgroup: 'Zonas de Rappaport', typeLabel: 'Zona menos oxigenada', color: '#bc7a71', animRole: 'organelle', animOrder: 2, desc: 'Mayor concentración de citocromo P450 y menor tensión de O₂.', keyPoints: ['MÁS vulnerable a isquemia, alcohol y paracetamol (NAPQI)'], pearl: 'La necrosis centrolobulillar es el sello del shock hepático y la sobredosis de acetaminofén.' },
    { meshId: 'limiting-plate', fma: 'FMA63168', es: 'Placa limitante', la: 'Lamina limitans', regionKey: 'zonas', subgroup: 'Arquitectura', typeLabel: 'Lámina hepatocitaria', color: '#c88e6e', desc: 'Fila periférica de hepatocitos que bordea el espacio porta.', keyPoints: ['Barrera entre estroma portal y parénquima'], pearl: 'Su destrucción inflamatoria («hepatitis de interfase») indica hepatitis crónica activa.' },
    { meshId: 'sinusoids', fma: 'FMA63169', es: 'Sinusoides hepáticos', la: 'Sinusoidei hepatici', regionKey: 'sinusoides', subgroup: 'Microcirculación', typeLabel: 'Capilar fenestrado', color: '#d8a5a0', animRole: 'organelle', animOrder: 1, desc: 'Canales vasculares discontinuos fenestrados rodeados por el espacio de Disse (células estrelladas de Ito).', keyPoints: ['Espacio de Disse: almacena vitamina A y genera fibrosis'], pearl: 'La capilarización de los sinusoides impulsa la hipertensión portal cirrótica.' },
    { meshId: 'kupffer-cells', fma: 'CL:0000091', es: 'Células de Kupffer', la: 'Macrophagocyti stellati', regionKey: 'sinusoides', subgroup: 'Defensa inmune', typeLabel: 'Macrófago residente', color: '#d49d3b', animRole: 'organelle', animOrder: 2, desc: 'Macrófagos fijos dentro de la luz sinusoidal que fagocitan bacterias intestinales, endotoxinas y eritrocitos viejos.', keyPoints: ['Línea de defensa portal'], pearl: 'No confundir con células de Ito (en el espacio de Disse, vitamina A y colágeno).' },
    { meshId: 'portal-tract-stroma', fma: 'FMA15754', es: 'Estroma del espacio porta', la: 'Spatium portale', regionKey: 'triada', subgroup: 'Tríada portal', typeLabel: 'Tejido conectivo', color: '#d4bfa0', desc: 'Envuelve la arteriola hepática, la vénula portal y el conductillo biliar en cada esquina del hexágono.', keyPoints: ['6 espacios porta por lobulillo clásico'], pearl: 'La fibrosis que une espacios porta vecinos indica evolución a cirrosis.' },
    { meshId: 'portal-venules', fma: 'FMA15756', es: 'Vénulas portales (interlobulillares)', la: 'Venulae portales', regionKey: 'triada', subgroup: 'Tríada portal', typeLabel: 'Rama portal', color: '#8672b5', animRole: 'vein', animOrder: 0, desc: 'Rama más voluminosa de la tríada portal; aporta sangre digestiva rica en nutrientes hacia los sinusoides.', keyPoints: ['75 % del flujo hepático'], pearl: 'Flujo centrípeto (periferia → centro).' },
    { meshId: 'hepatic-arterioles', fma: 'FMA15757', es: 'Arteriolas hepáticas', la: 'Arteriolae hepaticae', regionKey: 'triada', subgroup: 'Tríada portal', typeLabel: 'Rama arterial', color: '#c24844', animRole: 'artery', animOrder: 0, desc: 'Pequeñas ramas de pared gruesa que mezclan sangre oxigenada con la portal en el inicio de los sinusoides.', keyPoints: ['Oxígeno principal para hepatocitos'], pearl: 'Se distingue en histología por su pared muscular circular.' },
    { meshId: 'bile-ducts', fma: 'FMA15759', es: 'Conductillos biliares', la: 'Ductuli biliferi', regionKey: 'triada', subgroup: 'Tríada portal', typeLabel: 'Epitelio cúbico', color: '#709958', animRole: 'duct', animOrder: 3, desc: 'Drenan bilis en sentido CONTRARIO a la sangre (centrífugo: hepatocitos → periferia portal).', keyPoints: ['Epitelio cúbico simple (colangiocitos)'], pearl: 'Destruidos en la colangitis biliar primaria.' },
  ],
  cameraPresets: [
    { id: 'oblicua', label: 'Lobulillo 3D oblicuo', shortLabel: 'Oblicua', position: [3.2, 2.5, 4.0], target: [0, 0, 0] },
    { id: 'superior', label: 'Hexágono y zonas I–III', shortLabel: 'Superior', position: [0, 5.1, 0.7], target: [0, 0, 0] },
    { id: 'triada', label: 'Tríada portal', shortLabel: 'Tríada', position: [1.9, 1.4, 2.0], target: [0.8, 0.1, 0.6] },
  ],
  guidedTour: [
    { id: 'lb-1', title: 'Flujo Sanguíneo vs Biliar', subtitle: 'Parada 1 de 2 · Sentidos opuestos', description: 'La sangre fluye de la tríada portal hacia la vena central; la bilis fluye al revés.', presetId: 'superior', focusMeshId: 'central-vein', highlightMeshIds: ['portal-venules', 'hepatic-arterioles', 'central-vein', 'bile-ducts'], studyTip: 'Pulsa «Flujo zonal» para seguir el gradiente de oxígeno Zona I → III.' },
    { id: 'lb-2', title: 'Vulnerabilidad de Zona III', subtitle: 'Parada 2 de 2 · Isquemia y tóxicos', description: 'Cerca de la vena central hay menos O₂ y más enzimas CYP450.', presetId: 'oblicua', focusMeshId: 'centrilobular-hepatocytes', highlightMeshIds: ['centrilobular-hepatocytes', 'periportal-hepatocytes'], studyTip: 'Sobredosis de paracetamol y shock necrosan la Zona III.' },
  ],
  clinicalQuestions: [
    { id: 'lbq-1', targetMeshId: 'centrilobular-hepatocytes', regionKey: 'zonas', vignette: 'Paciente con intoxicación aguda por paracetamol (acetaminofén) presenta elevación masiva de transaminasas.', question: '¿Qué zona del acino hepático es más rica en CYP450 y más vulnerable a isquemia y paracetamol?', options: [{ meshId: 'centrilobular-hepatocytes', label: 'Zona III (centrolobulillar)' }, { meshId: 'periportal-hepatocytes', label: 'Zona I (periportal)' }, { meshId: 'bile-ducts', label: 'Conductillos biliares' }, { meshId: 'kupffer-cells', label: 'Células de Kupffer' }], explanation: 'La Zona III sufre necrosis precoz en shock e intoxicación por NAPQI.' },
    { id: 'lbq-2', targetMeshId: 'kupffer-cells', regionKey: 'sinusoides', vignette: 'La sangre venosa portal transporta antígenos y bacterias desde el intestino hacia el lobulillo hepático.', question: '¿Qué célula residente en la luz de los sinusoides elimina bacterias procedentes de la vena porta?', options: [{ meshId: 'kupffer-cells', label: 'Célula de Kupffer' }, { meshId: 'central-vein', label: 'Vena central' }, { meshId: 'limiting-plate', label: 'Placa limitante' }, { meshId: 'portal-tract-stroma', label: 'Estroma portal' }], explanation: 'Las células de Kupffer son macrófagos sinusoidales residentes.' },
  ],
  divisionFilters: [
    { id: 'Parénquima', label: 'Zonas I–III' },
    { id: 'Tríada portal', label: 'Tríada' },
  ],
  attribution: {
    datasetLabel: 'OrganUI Liver Lobule (geometría esquemática CC0)',
    licenseName: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    repoUrl: 'https://github.com/organui/organui',
    note: '11 estructuras microanatómicas del lobulillo hepático clásico (dominio público CC0).',
  },
});

export const BONE_MARROW_SYSTEM = buildCompactSystem({
  id: 'medula-osea',
  macroSystemId: 'histologia',
  prefix: 'mos',
  firestoreRegion: 'histologia',
  name: 'Médula Ósea y Pelvis Hematopoyética',
  shortName: 'Médula ósea',
  tagline: 'Médula roja activa en ilion, isquion y pubis (HRA)',
  description: '14 estructuras pélvicas (HuBMAP HRA CC BY 4.0): compartimentos de médula ósea roja y corteza ósea de ilion, isquion y pubis bilaterales, más sacro y cóccix.',
  accentHex: '#a84c4c',
  modelUrl: '/models/bone-marrow.glb',
  canonicalSize: 3.3,
  animation: { id: 'cellular-activity', label: 'Hematopoyesis', activeLabel: 'Producción hematopoyética pélvica', tooltip: 'Resalta los compartimentos de médula ósea roja bajo la cortical' },
  keyPointsTitle: 'Hematopoyesis Clínica',
  regions: {
    medula: { label: 'Médula Ósea Roja', color: '#b84c4c', division: 'Hematopoyesis' },
    corteza: { label: 'Corteza Ósea (Ilion/Isquion/Pubis)', color: '#dfd0b4', division: 'Corteza' },
  },
  specs: [
    ...(['left-ilium-marrow', 'right-ilium-marrow', 'left-ischium-marrow', 'right-ischium-marrow', 'left-pubis-marrow', 'right-pubis-marrow'] as const).map((id) => {
      const side = id.startsWith('left') ? 'izquierdo' : 'derecho';
      const bone = id.includes('ilium') ? 'Ilion' : id.includes('ischium') ? 'Isquion' : 'Pubis';
      return {
        meshId: id, fma: 'UBERON:0002371', es: `Médula ósea de ${bone.toLowerCase()} ${side}`, la: `Medulla ossium (${bone})`,
        regionKey: 'medula', subgroup: 'Médula roja activa', typeLabel: 'Nicho hematopoyético',
        laterality: side as 'derecho' | 'izquierdo', color: '#b84c4c', animRole: 'organelle' as const, animOrder: 1,
        desc: `En el adulto, la pelvis (especialmente la cresta ilíaca) conserva médula ósea roja hematopoyética activa productora de eritrocitos, leucocitos y plaquetas.`,
        keyPoints: ['Células madre hematopoyéticas CD34+', bone === 'Ilion' ? 'Sitio estándar de biopsia/aspirado (EIPS)' : 'Parte del hueso coxal adulto'],
        pearl: bone === 'Ilion' ? 'La cresta ilíaca posterosuperior es el lugar más seguro y accesible para biopsia de médula ósea en adultos.' : 'En niños también hay médula roja en huesos largos; en adultos persiste en pelvis, esternón, vértebras y costillas.',
      };
    }),
    ...(['left-ilium-cortex', 'right-ilium-cortex', 'left-ischium-cortex', 'right-ischium-cortex', 'left-pubis-cortex', 'right-pubis-cortex'] as const).map((id) => {
      const side = id.startsWith('left') ? 'izquierdo' : 'derecho';
      const bone = id.includes('ilium') ? 'Ilion' : id.includes('ischium') ? 'Isquion' : 'Pubis';
      return {
        meshId: id, fma: 'HRA / UBERON', es: `Corteza de ${bone.toLowerCase()} ${side}`, la: `${bone} cortex`,
        regionKey: 'corteza', subgroup: 'Hueso cortical', typeLabel: 'Tejido óseo compacto',
        laterality: side as 'derecho' | 'izquierdo', color: '#e2d5be', roughness: 0.56,
        desc: `Lámina compacta externa que protege el tejido trabecular y la médula ósea roja interna.`,
        keyPoints: ['Activa Rayos X para transparentar la cortical y ver la médula'],
        pearl: 'La biopsia con aguja de Jamshidi atraviesa la cortical externa para tomar el cilindro medular.',
      };
    }),
    { meshId: 'sacrum', fma: 'FMA16202', es: 'Sacro', la: 'Os sacrum', regionKey: 'corteza', subgroup: 'Eje posterior', typeLabel: 'Hueso axial', color: '#d4c5ab', desc: 'Cierra posteriormente el anillo pélvico junto a ambas crestas ilíacas.', keyPoints: ['Articulaciones sacroilíacas'], pearl: 'Referencia medial al localizar la espina ilíaca posterosuperior.' },
    { meshId: 'coccyx', fma: 'FMA12516', es: 'Cóccix', la: 'Os coccygis', regionKey: 'corteza', subgroup: 'Eje posterior', typeLabel: 'Hueso axial', color: '#c9b89c', desc: 'Extremo inferior del eje vertebral.', keyPoints: ['Anclaje muscular pélvico'], pearl: 'Puede lesionarse en caídas sentado (coccidinia).' },
  ],
  cameraPresets: [
    { id: 'anterior', label: 'Vista anterior (pelvis)', shortLabel: 'Anterior', position: [0.2, 0.25, 5.2], target: [0, 0, 0] },
    { id: 'posterior', label: 'Cresta ilíaca post. (biopsia)', shortLabel: 'Biopsia', position: [0, 0.35, -5.2], target: [0, 0, 0] },
    { id: 'superior', label: 'Anillo pélvico', shortLabel: 'Superior', position: [0, 5.0, 1.3], target: [0, 0, 0] },
  ],
  guidedTour: [
    { id: 'bm-1', title: 'Médula Roja en el Adulto', subtitle: 'Parada 1 de 2 · Pelvis y axial', description: 'El ilion, isquion y pubis retienen médula roja productiva durante toda la vida adulta.', presetId: 'anterior', focusMeshId: 'right-ilium-marrow', highlightMeshIds: ['right-ilium-marrow', 'left-ilium-marrow', 'right-ischium-marrow'], studyTip: 'Activa Rayos X para revelar toda la médula interna dentro de la cortical.' },
    { id: 'bm-2', title: 'Sitio de Aspirado/Biopsia', subtitle: 'Parada 2 de 2 · EIPS', description: 'La espina ilíaca posterosuperior ofrece fácil acceso sin riesgo visceral.', presetId: 'posterior', focusMeshId: 'left-ilium-marrow', highlightMeshIds: ['left-ilium-marrow', 'sacrum'], studyTip: 'Procedimiento esencial en leucemias, mieloma y aplasia medular.' },
  ],
  clinicalQuestions: [
    { id: 'bmq-1', targetMeshId: 'right-ilium-marrow', regionKey: 'medula', vignette: 'Se sospecha leucemia aguda en un adulto; el hematólogo indica una biopsia de médula ósea segura.', question: '¿Cuál es el sitio estándar de biopsia medular en el adulto?', options: [{ meshId: 'right-ilium-marrow', label: 'Médula del ilion (cresta ilíaca post.)' }, { meshId: 'coccyx', label: 'Cóccix' }, { meshId: 'right-pubis-cortex', label: 'Corteza púbica' }, { meshId: 'sacrum', label: 'Sacro' }], explanation: 'La cresta ilíaca posterosuperior contiene abundante médula roja y acceso seguro.' },
  ],
  divisionFilters: [
    { id: 'Hematopoyesis', label: 'Médula roja' },
    { id: 'Corteza', label: 'Corteza' },
  ],
  attribution: {
    datasetLabel: 'HuBMAP HRA Bone Marrow (CC BY 4.0)',
    licenseName: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    repoUrl: 'https://github.com/organui/organui',
    note: '14 estructuras pélvicas corticales y medulares del Human Reference Atlas.',
  },
});
