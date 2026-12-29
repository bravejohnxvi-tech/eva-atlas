import { calcium, endplate, excitation, muscleSpike, nodalSpike, slide, tension } from './neuromuscular';
import type { SystemId } from '../data/anatomyTypes';
import type { Simulation } from './simulations';

const peak = (t: number, center: number, width: number) => Math.exp(-(((t - center) / width) ** 2));
const smooth = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
export const breathVolume = (t: number) => smooth(t < 0.42 ? t / 0.42 : (1 - t) / 0.58);
export const bladderVolume = (t: number, s: Simulation) => {
  const end = s.phases[2].start;
  return t < end ? t / end : 1 - smooth((t - end) / (1 - end));
};
export function activity(t: number, s: Simulation) {
  if (['quiet', 'forced', 'gas', 'sinus'].includes(s.id)) return breathVolume(t) * s.gain;
  if (s.id === 'void' || s.id === 'fill') return bladderVolume(t, s);
  if (s.id === 'night') return Math.max(0, -Math.sin(2 * Math.PI * t));
  return smooth(2 * t) * s.gain;
}
const ecg = (t: number) =>
  0.16 * peak(t, 0.045, 0.022) -
  0.16 * peak(t, 0.127, 0.009) +
  peak(t, 0.146, 0.009) -
  0.26 * peak(t, 0.168, 0.011) +
  0.28 * peak(t, 0.43, 0.055);
const aorta = (t: number) =>
  t < 0.25
    ? 86 - 24 * t
    : t < 0.52
      ? 80 + 40 * Math.sin((t - 0.25) * 8.6)
      : 110 - (24 * (t - 0.52)) / 0.48 - 7 * peak(t, 0.54, 0.012);
const ventricle = (t: number) =>
  t < 0.16
    ? 8 + 5 * peak(t, 0.1, 0.04)
    : t < 0.25
      ? 8 + 72 * smooth((t - 0.16) / 0.09)
      : t < 0.52
        ? aorta(t) + 2
        : t < 0.62
          ? 5 + 105 * smooth((0.62 - t) / 0.1)
          : 5 + (3 * (t - 0.62)) / 0.38;
export const pressure = (t: number) =>
  80 +
  40 * (t < 0.18 ? smooth(t / 0.18) : (Math.exp(-2 * (t - 0.18)) * (1 - t)) / 0.82) -
  6 * peak(t, 0.36, 0.015) +
  4 * peak(t, 0.4, 0.025);

type Trace = [label: string, value: (t: number) => number, min: number, max: number];

// Schematic, normalized time. Fixed physical ranges keep comparisons on the same scale.
export function traces(system: SystemId, sim: Simulation): Trace[] {
  if (system === 'axon')
    return ['Proximal', 'Medio', 'Distal'].map((name, index) => [
      name + ' · mV',
      (t) => -70 + 100 * nodalSpike(t, index, sim.id === 'block'),
      -90,
      40,
    ]);
  if (system === 'sinapsis')
    return [
      ['Ca²⁺ relativo', (t) => calcium(t) * sim.gain, 0, 1],
      ['PEPS relativo', (t) => excitation(t) * sim.gain, 0, 1],
    ];
  if (system === 'placa-motora')
    return [
      ['Potencial de placa · mV', (t) => 38 * endplate(t) * sim.gain, 0, 40],
      ['Fibra distal · mV', (t) => -90 + (sim.id === 'endplate' ? 120 * muscleSpike(t) : 0), -100, 40],
    ];
  if (system === 'sarcomero')
    return [
      ['Tensión relativa', tension, 0, 1],
      ['Longitud Z–Z · %', (t) => 100 * (1 - (sim.id === 'sliding' ? slide(t) / 2.2 : 0)), 80, 101],
    ];
  if (system === 'corazon')
    return [
      ['ECG · mV', ecg, -0.35, 1.1],
      ['Aorta · mmHg', aorta, 0, 130],
      ['VI · mmHg', ventricle, 0, 130],
    ];
  if (system === 'vascular') return [['Presión arterial · mmHg', pressure, 70, 125]];
  if (system === 'vejiga')
    return [
      ['Volumen · ml', (t) => 400 * bladderVolume(t, sim), 0, 450],
      [
        'Detrusor · cmH₂O',
        (t) => 5 + 4 * bladderVolume(t, sim) + 32 * peak(t, sim.phases[2].start, (1 - sim.phases[1].start) * 0.32),
        0,
        45,
      ],
    ];
  if (system === 'medula' || system === 'nervios' || sim.id === 'brainstem')
    return [['Potencial local · mV', (t) => -70 + 102 * peak(t, 0.45, 0.06) - 12 * peak(t, 0.59, 0.07), -90, 40]];
  if (['quiet', 'forced', 'gas', 'sinus'].includes(sim.id))
    return [
      ['Δ volumen · L', (t) => activity(t, sim) * 0.5, 0, 1],
      [
        'Flujo · L/s',
        (t) =>
          (0.5 * (activity(Math.min(1, t + 0.001), sim) - activity(Math.max(0, t - 0.001), sim))) /
          (0.002 * sim.seconds),
        -1,
        1,
      ],
    ];
  if (system === 'ojo' && sim.id === 'light')
    return [['Diámetro pupilar · mm', (t) => 6 - 3 * activity(t, sim), 2, 7]];
  if (system === 'piel')
    return [['Flujo cutáneo relativo', (t) => 1 + (sim.id === 'heat' ? 1 : -0.6) * activity(t, sim), 0, 2]];
  if (system === 'oido' || sim.id === 'voice')
    return [['Vibración relativa', (t) => sim.gain * Math.sin(t * Math.PI * (system === 'oido' ? 6 : 12)), -1, 1]];
  if (sim.id === 'night') return [['Melatonina relativa', (t) => activity(t, sim), 0, 1]];
  if (sim.id === 'alternate')
    return [
      ['Agonista', (t) => Math.max(0, Math.sin(2 * Math.PI * t)), 0, 1],
      ['Antagonista', (t) => Math.max(0, -Math.sin(2 * Math.PI * t)), 0, 1],
    ];
  if (sim.id === 'load' || sim.id === 'light-load') return [['Tensión relativa', (t) => activity(t, sim), 0, 1]];
  if (sim.id === 'gaze') return [['Excursión ocular relativa', (t) => Math.sin(2 * Math.PI * t), -1, 1]];
  if (sim.id === 'lens') return [['Acomodación relativa', (t) => activity(t, sim), 0, 1]];
  if (sim.id === 'reveal') return [['Apertura didáctica', (t) => Math.min(1, t / 0.28, (1 - t) / 0.2), 0, 1]];
  if (sim.id === 'bolus') return [['Progreso del bolo', (t) => t, 0, 1]];
  if (sim.id === 'mix') return [['Compresión local', (t) => smooth(4 * t), 0, 1]];
  if (sim.id === 'perfusion')
    return [
      ['Aporte relativo', (t) => peak(t, 0.2, 0.2), 0, 1],
      ['Retorno relativo', (t) => peak(t, 0.75, 0.2), 0, 1],
    ];
  if (sim.id === 'urine' || sim.id === 'filter') {
    const start = sim.id === 'filter' ? 0.7 : 0.25;
    return [['Contracción ureteral', (t) => Math.sin((Math.PI * Math.max(0, t - start)) / (1 - start)), 0, 1]];
  }
  return [['Actividad relativa', (t) => activity(t, sim), 0, Math.max(1, sim.gain)]];
}
