import React, { useState } from 'react';
import {
  Camera,
  Eye,
  Crosshair,
  Link2,
  Layers,
  Scissors,
  Wind,
  RotateCcw,
  FlipHorizontal2,
} from 'lucide-react';
import { CAMERA_PRESETS } from '../data/skeletal/quizAndTour';
import type { CameraPreset, CutPlaneAxis, DisplayMode } from '../data/skeletal/types';
import type { CutPlaneState } from './Viewport3D';

interface ViewportToolbarProps {
  displayMode: DisplayMode;
  onChangeDisplayMode: (mode: DisplayMode) => void;
  showArticulations: boolean;
  onToggleArticulations: () => void;
  explodeAmount: number;
  onChangeExplode: (val: number) => void;
  cutPlane: CutPlaneState;
  onChangeCutPlane: (next: CutPlaneState) => void;
  breathingActive: boolean;
  onToggleBreathing: () => void;
  onSelectPreset: (preset: CameraPreset) => void;
  onResetAll: () => void;
}

type PopoverId = 'vistas' | 'explode' | 'corte' | null;

export const ViewportToolbar: React.FC<ViewportToolbarProps> = ({
  displayMode,
  onChangeDisplayMode,
  showArticulations,
  onToggleArticulations,
  explodeAmount,
  onChangeExplode,
  cutPlane,
  onChangeCutPlane,
  breathingActive,
  onToggleBreathing,
  onSelectPreset,
  onResetAll,
}) => {
  const [openPop, setOpenPop] = useState<PopoverId>(null);

  const toggle = (id: PopoverId) => setOpenPop((cur) => (cur === id ? null : id));

  return (
    <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex flex-col items-center px-3">
      {/* Popovers */}
      {openPop === 'vistas' && (
        <div className="pointer-events-auto mb-2.5 w-80 max-w-[92vw] rounded-2xl border border-[var(--border-strong)] bg-[var(--glass)] p-3 shadow-2xl backdrop-blur-md">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Vistas anatómicas
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {CAMERA_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPreset(p);
                  setOpenPop(null);
                }}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {p.shortLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {openPop === 'explode' && (
        <div className="pointer-events-auto mb-2.5 w-72 rounded-2xl border border-[var(--border-strong)] bg-[var(--glass)] p-3.5 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Vista explosionada</span>
            <span className="font-mono-code text-[var(--accent)]">
              {Math.round(explodeAmount * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={explodeAmount}
            onChange={(e) => onChangeExplode(Number(e.target.value))}
            className="studio-slider mt-3 w-full"
          />
          <div className="mt-2 flex justify-between text-[10px] text-[var(--text-muted)]">
            <span>Armado</span>
            <button
              type="button"
              onClick={() => onChangeExplode(0)}
              className="text-[var(--accent)] hover:underline"
            >
              Restaurar
            </button>
            <span>Desarmado</span>
          </div>
        </div>
      )}

      {openPop === 'corte' && (
        <div className="pointer-events-auto mb-2.5 w-72 rounded-2xl border border-[var(--border-strong)] bg-[var(--glass)] p-3.5 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Plano de corte</span>
            {cutPlane.axis !== 'none' && (
              <button
                type="button"
                onClick={() => onChangeCutPlane({ ...cutPlane, flipped: !cutPlane.flipped })}
                className="flex items-center gap-1 rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <FlipHorizontal2 className="h-3 w-3" />
                Invertir
              </button>
            )}
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1">
            {(
              [
                ['none', 'Off'],
                ['sagital', 'Sagital'],
                ['coronal', 'Coronal'],
                ['transversal', 'Transv.'],
              ] as [CutPlaneAxis, string][]
            ).map(([axis, label]) => (
              <button
                key={axis}
                type="button"
                onClick={() => onChangeCutPlane({ ...cutPlane, axis })}
                className={`rounded-lg py-1 text-[10px] font-semibold transition ${
                  cutPlane.axis === axis
                    ? 'bg-[var(--accent)] text-slate-950'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {cutPlane.axis !== 'none' && (
            <input
              type="range"
              min={-1}
              max={1}
              step={0.02}
              value={cutPlane.position}
              onChange={(e) => onChangeCutPlane({ ...cutPlane, position: Number(e.target.value) })}
              className="studio-slider mt-3 w-full"
            />
          )}
        </div>
      )}

      {/* Main Dock */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-[var(--border-strong)] bg-[var(--glass)] p-1.5 shadow-2xl backdrop-blur-md">
        <button
          type="button"
          onClick={() => toggle('vistas')}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
            openPop === 'vistas'
              ? 'bg-[var(--accent)] text-slate-950'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Vistas</span>
        </button>

        <div className="mx-0.5 h-5 w-px bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => onChangeDisplayMode(displayMode === 'xray' ? 'normal' : 'xray')}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
            displayMode === 'xray'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Modo Rayos X"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Rayos X</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeDisplayMode(displayMode === 'isolate' ? 'normal' : 'isolate')}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
            displayMode === 'isolate'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Aislar pieza seleccionada"
        >
          <Crosshair className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Aislar</span>
        </button>

        <button
          type="button"
          onClick={onToggleArticulations}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
            showArticulations
              ? 'bg-amber-500/20 text-amber-400 ring-1 ring-amber-500/40'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Resaltar huesos articulados vecinos"
        >
          <Link2 className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Articulaciones</span>
        </button>

        <div className="mx-0.5 h-5 w-px bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => toggle('explode')}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
            openPop === 'explode' || explodeAmount > 0.01
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Vista explosionada"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Desarmar</span>
        </button>

        <button
          type="button"
          onClick={() => toggle('corte')}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
            openPop === 'corte' || cutPlane.axis !== 'none'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/40'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Planos anatómicos de corte"
        >
          <Scissors className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Corte</span>
        </button>

        <button
          type="button"
          onClick={onToggleBreathing}
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition ${
            breathingActive
              ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Animación fisiológica de respiración costal"
        >
          <Wind className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Respiración</span>
        </button>

        <div className="mx-0.5 h-5 w-px bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => {
            setOpenPop(null);
            onResetAll();
          }}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          title="Restablecer vista (R)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
