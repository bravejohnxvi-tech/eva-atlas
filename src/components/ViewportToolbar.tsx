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
    <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-30 flex flex-col items-center px-3">
      {/* Popovers */}
      {openPop === 'vistas' && (
        <div className="animate-glass-pop cupertino-glass-strong pointer-events-auto mb-2.5 w-80 max-w-[92vw] rounded-[20px] p-3.5">
          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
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
                className="cupertino-card rounded-xl px-2 py-2 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
              >
                {p.shortLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {openPop === 'explode' && (
        <div className="animate-glass-pop cupertino-glass-strong pointer-events-auto mb-2.5 w-72 rounded-[20px] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Vista explosionada</span>
            <span className="font-mono-code font-medium text-[var(--accent)]">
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
            className="studio-slider mt-3.5 w-full"
          />
          <div className="mt-2.5 flex justify-between text-[10px] text-[var(--text-muted)]">
            <span>Armado</span>
            <button
              type="button"
              onClick={() => onChangeExplode(0)}
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Restaurar
            </button>
            <span>Desarmado</span>
          </div>
        </div>
      )}

      {openPop === 'corte' && (
        <div className="animate-glass-pop cupertino-glass-strong pointer-events-auto mb-2.5 w-72 rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Plano de corte</span>
            {cutPlane.axis !== 'none' && (
              <button
                type="button"
                onClick={() => onChangeCutPlane({ ...cutPlane, flipped: !cutPlane.flipped })}
                className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <FlipHorizontal2 className="h-3 w-3" />
                Invertir
              </button>
            )}
          </div>
          <div className="mt-2.5 grid grid-cols-4 gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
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
                className={`rounded-full py-1 text-[10px] font-semibold transition ${
                  cutPlane.axis === axis
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--accent)]/25'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
              className="studio-slider mt-3.5 w-full"
            />
          )}
        </div>
      )}

      {/* Main Cupertino Capsule Dock */}
      <div className="cupertino-glass pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-full px-2 py-1.5">
        <button
          type="button"
          onClick={() => toggle('vistas')}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
            openPop === 'vistas'
              ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Vistas</span>
        </button>

        <div className="mx-0.5 h-4 w-px bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => onChangeDisplayMode(displayMode === 'xray' ? 'normal' : 'xray')}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${
            displayMode === 'xray'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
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
          className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${
            displayMode === 'isolate'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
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
          className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${
            showArticulations
              ? 'bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] ring-1 ring-[var(--accent-gold)]/35'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Resaltar huesos articulados vecinos"
        >
          <Link2 className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Articulaciones</span>
        </button>

        <div className="mx-0.5 h-4 w-px bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => toggle('explode')}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${
            openPop === 'explode' || explodeAmount > 0.01
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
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
          className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${
            openPop === 'corte' || cutPlane.axis !== 'none'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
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
          className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${
            breathingActive
              ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] ring-1 ring-[var(--accent-emerald)]/35'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
          title="Animación fisiológica de respiración costal"
        >
          <Wind className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Respiración</span>
        </button>

        <div className="mx-0.5 h-4 w-px bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => {
            setOpenPop(null);
            onResetAll();
          }}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          title="Restablecer vista (R)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
