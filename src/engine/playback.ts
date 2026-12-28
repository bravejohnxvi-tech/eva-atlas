import type { Simulation } from './simulations';

// One clock per launch. Only the timeline rerenders. The 3D scene requests frames on demand.
export class Playback {
  private listeners = new Set<() => void>();
  private state = { t: 0, playing: true, speed: 1, loop: true, particles: true, highlight: false };

  constructor(readonly simulation: Simulation) {}

  snapshot = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  update(changes: Partial<typeof this.state>) {
    this.state = { ...this.state, ...changes };
    this.listeners.forEach((listener) => listener());
  }

  seek(t: number) {
    this.update({ playing: false, t: Math.min(1, Math.max(0, t)) });
  }

  toggle() {
    const { playing, t } = this.state;
    this.update({ playing: !playing, t: t === 1 ? 0 : t });
  }

  advance(delta: number) {
    const { playing, speed, loop, t } = this.state;
    if (!playing) return;
    const next = t + (delta * speed) / this.simulation.seconds;
    if (next >= 1 && !loop) this.seek(1);
    else this.update({ t: next % 1 });
  }
}
