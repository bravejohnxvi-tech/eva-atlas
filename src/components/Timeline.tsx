import { useMemo, useState, useSyncExternalStore } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Highlighter,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Waves,
  X,
} from 'lucide-react';
import { SYSTEM_LIST, type SystemId } from '../data/systems';
import { phaseAt, simulations, type Simulation } from '../engine/simulations';
import { traces } from '../engine/telemetry';
import type { Playback } from '../engine/playback';

interface Props {
  system: SystemId;
  playback: Playback;
  launch: (id: SystemId, sim: Simulation) => void;
  close: () => void;
}

const palette = ['var(--accent-emerald)', 'var(--accent)', 'var(--accent-gold)'];
function Signals({ system, simulation, t }: { system: SystemId; simulation: Simulation; t: number }) {
  const curves = useMemo(
    () =>
      traces(system, simulation).map(([label, value, min, max]) => {
        const y = (x: number) => 39 - (36 * (value(x) - min)) / (max - min);
        const points = Array.from({ length: 241 }, (_, i) => i + ',' + y(i / 240).toFixed(2)).join(' ');
        return { label, value, points, y };
      }),
    [system, simulation]
  );
  return (
    <div
      className="mb-1 grid gap-1.5 rounded-xl bg-[var(--bg-subtle)] p-1.5"
      aria-label="Telemetría didáctica"
      style={{ gridTemplateColumns: `repeat(${curves.length}, minmax(0,1fr))` }}
    >
      {curves.map(({ label, value, points, y }, i) => (
        <div key={label} className="flex flex-col justify-between text-[10px] font-medium tabular-nums">
          <div className="flex flex-wrap justify-between gap-x-1">
            <span>{label}</span>
            <strong>{value(t).toFixed(2)}</strong>
          </div>
          <svg viewBox="0 0 240 42" preserveAspectRatio="none" className="h-10 w-full" aria-hidden>
            <path
              d="M0 10H240 M0 21H240 M0 32H240 M60 0V42 M120 0V42 M180 0V42"
              stroke="var(--border-subtle)"
              vectorEffect="non-scaling-stroke"
            />
            <polyline
              points={points}
              stroke={palette[i]}
              strokeWidth="1.7"
              vectorEffect="non-scaling-stroke"
              fill="none"
            />
            <path d={`M${240 * t} 0V42`} stroke="currentColor" vectorEffect="non-scaling-stroke" />
            <circle cx={240 * t} cy={y(t)} r="3.5" fill={palette[i]} />
          </svg>
        </div>
      ))}
    </div>
  );
}

export default function Timeline({ system, playback, launch, close }: Props) {
  const { t, playing, loop, speed, particles, highlight } = useSyncExternalStore(
    playback.subscribe,
    playback.snapshot
  );
  const sim = playback.simulation;
  const phase = phaseAt(sim, t);
  const [compact, setCompact] = useState(false);
  const [expanded, setExpanded] = useState(() => window.innerWidth >= 768);
  const groups = useMemo(
    () =>
      [...SYSTEM_LIST]
        .sort((a, b) => Number(b.id === system) - Number(a.id === system))
        .map((s) => (
          <optgroup label={s.shortName} key={s.id}>
            {simulations[s.id].map((item) => (
              <option key={item.id} value={s.id + '/' + item.id}>
                {item.name}
              </option>
            ))}
          </optgroup>
        )),
    [system]
  );
  const playButton = (
    <button
      className="bg-[var(--accent)] text-[var(--accent-ink)]"
      aria-label={playing ? 'Pausar' : 'Reproducir'}
      onClick={() => playback.toggle()}
    >
      {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
    </button>
  );

  if (compact) {
    return (
      <section
        aria-label="Simulación"
        className="simulation cupertino-glass-strong pointer-events-auto mx-auto mb-2 flex w-fit max-w-full items-center gap-1 rounded-full p-1 text-xs"
      >
        {playButton}
        <button
          aria-label="Expandir reproductor"
          className="min-w-0 font-semibold text-[var(--accent-emerald)]"
          onClick={() => setCompact(false)}
        >
          <span className="truncate">{phase.title}</span>
          <span className="font-mono-code">{speed}×</span>
          <ChevronUp size={16} className="shrink-0" />
        </button>
        <button aria-label="Cerrar simulación" onClick={close}>
          <X size={16} />
        </button>
      </section>
    );
  }
  return (
    <section
      aria-label="Simulación"
      className="simulation cupertino-glass-strong pointer-events-auto mx-auto mb-2 max-h-[52dvh] w-full max-w-xl overflow-y-auto rounded-[21px] px-3 py-2 text-xs"
    >
      <div className="mb-1 flex items-center gap-1">
        <select
          className="min-w-0 flex-1 font-bold text-[var(--accent-emerald)]"
          aria-label="Simulación y lámina"
          value={system + '/' + sim.id}
          onChange={(e) => {
            const [id, key] = e.target.value.split('/') as [SystemId, string];
            const next = simulations[id].find((s) => s.id === key);
            if (next) launch(id, next);
          }}
        >
          {groups}
        </select>
        <button
          aria-expanded={expanded}
          aria-label="Telemetría"
          title="Telemetría didáctica"
          onClick={() => setExpanded(!expanded)}
        >
          <Activity size={16} />
          <span className="hidden sm:inline">Curvas</span>
        </button>
        <button aria-label="Plegar reproductor" title="Plegar reproductor" onClick={() => setCompact(true)}>
          <ChevronDown size={16} />
        </button>
        <button aria-label="Cerrar simulación" title="Cerrar simulación" onClick={close}>
          <X size={16} />
        </button>
      </div>
      {expanded && <Signals system={system} simulation={sim} t={t} />}
      <div className="flex items-center justify-between gap-2">
        <select
          className="min-w-0 font-semibold"
          aria-label="Saltar a fase"
          value={phase.start}
          onChange={(e) => playback.seek(+e.target.value)}
        >
          {sim.phases.map((p, i) => (
            <option value={p.start} key={p.start}>
              {i + 1} · {p.title}
            </option>
          ))}
        </select>
        <span className="font-mono-code text-[11px] tabular-nums">{Math.round(100 * t)}%</span>
      </div>
      <p className="min-h-12 text-[11.5px] leading-4 text-[var(--text-secondary)] sm:min-h-8">{phase.text}</p>
      <div className="relative mx-1 flex h-7 items-center">
        <input
          type="range"
          aria-label="Posición del ciclo"
          min="0"
          max="100"
          step="0.01"
          value={t * 100}
          onPointerDown={() => playback.seek(t)}
          onChange={(e) => playback.seek(+e.target.value / 100)}
          className="w-full cursor-pointer touch-none accent-[var(--accent)]"
        />
        {sim.phases.slice(1).map((p) => (
          <span
            key={p.start}
            className="pointer-events-none absolute bottom-0 h-1 w-px bg-[var(--accent)]"
            style={{ left: p.start * 100 + '%' }}
          />
        ))}
      </div>
      <div className="mt-1 flex items-center justify-between gap-1">
        {playButton}
        <button title="Reiniciar" aria-label="Reiniciar" onClick={() => playback.update({ t: 0 })}>
          <RotateCcw size={15} />
        </button>
        <select
          className="font-semibold"
          aria-label="Velocidad"
          value={speed}
          onChange={(e) => playback.update({ speed: +e.target.value })}
        >
          {[0.25, 0.5, 1, 1.5, 2].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
        <button
          title="Bucle"
          aria-label="Bucle"
          aria-pressed={loop}
          onClick={() => playback.update({ loop: !loop })}
        >
          <Repeat size={15} />
        </button>
        <button
          title="Partículas de flujo"
          aria-label="Partículas de flujo"
          aria-pressed={particles}
          onClick={() => playback.update({ particles: !particles })}
        >
          <Waves size={15} />
          Flujo
        </button>
        <button
          title="Resaltar protagonistas"
          aria-label="Resaltar protagonistas"
          aria-pressed={highlight}
          onClick={() => playback.update({ highlight: !highlight })}
        >
          <Highlighter size={15} />
          Foco
        </button>
      </div>
    </section>
  );
}
