import React, { useState } from 'react';
import {
  Camera,
  Eye,
  Crosshair,
  Link2,
  Layers,
  Scissors,
  Wind,
  HeartPulse,
  Sparkles,
  RotateCcw,
  FlipHorizontal2,
} from 'lucide-react';
import type { SystemCameraPreset, SystemDefinition } from '../data/anatomyTypes';
import type { CutPlaneAxis, DisplayMode } from '../data/skeletal/types';
import type { CutPlaneState } from './Viewport3D';

interface ViewportToolbarProps {
  system: SystemDefinition;
  displayMode: DisplayMode;
  onChangeDisplayMode: (mode: DisplayMode) => void;
  showRelated: boolean;
  onToggleRelated: () => void;
  explodeAmount: number;
  onChangeExplode: (val: number) => void;
  cutPlane: CutPlaneState;
  onChangeCutPlane: (next: CutPlaneState) => void;
  animationActive: boolean;
  onToggleAnimation: () => void;
  onSelectPreset: (preset: SystemCameraPreset) => void;
  onResetAll: () => void;
  hiddenOnMobile?: boolean;
}

type PopoverId = 'vistas' | 'explode' | 'corte' | null;

export const ViewportToolbar: React.FC<ViewportToolbarProps> = ({
  system,
  displayMode,
  onChangeDisplayMode,
  showRelated,
  onToggleRelated,
  explodeAmount,
  onChangeExplode,
  cutPlane,
  onChangeCutPlane,
  animationActive,
  onToggleAnimation,
  onSelectPreset,
  onResetAll,
  hiddenOnMobile = false,
}) => {
  const [openPop, setOpenPop] = useState<PopoverId>(null);
  const toggle = (id: PopoverId) => setOpenPop((cur) => (cur === id ? null : id));

  const anim = system.animation;
  const AnimIcon =
    anim?.id === 'heartbeat' ? HeartPulse : anim?.id === 'reveal-brain' ? Sparkles : Wind;

  return (
    <div
      className={`pb-safe pointer-events-none fixed bottom-3 left-0 right-0 z-30 flex flex-col items-center px-2.5 transition-all duration-300 ${
        hiddenOnMobile ? 'translate-y-24 opacity-0 md:translate-y-0 md:opacity-100' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Popovers */}
      {openPop === 'vistas' && (
        <div className="animate-glass-pop cupertino-glass-strong pointer-events-auto mb-2.5 w-80 max-w-[92vw] rounded-[20px] p-3.5">
          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Vistas · {system.shortName}
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {system.cameraPresets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPreset(p);
                  setOpenPop(null);
                }}
                className="cupertino-card rounded-xl px-2 py-2 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
              >
                {p.shortLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {openPop === 'explode' && (
        <div className="animate-glass-pop cupertino-glass-strong pointer-events-auto mb-2.5 w-72 max-w-[90vw] rounded-[20px] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Vista explosionada</span>
            <span className="font-mono-code font-medium text-[var(--accent)]">{Math.round(explodeAmount * 100)}%</span>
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
            <button type="button" onClick={() => onChangeExplode(0)} className="font-medium text-[var(--accent)]">
              Restaurar
            </button>
            <span>Desarmado</span>
          </div>
        </div>
      )}

      {openPop === 'corte' && (
        <div className="animate-glass-pop cupertino-glass-strong pointer-events-auto mb-2.5 w-72 max-w-[90vw] rounded-[20px] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Plano de corte</span>
            {cutPlane.axis !== 'none' && (
              <button
                type="button"
                onClick={() => onChangeCutPlane({ ...cutPlane, flipped: !cutPlane.flipped })}
                className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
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
                    ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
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

      {/* Horizontal-scrollable dock on narrow phones, centered pill on tablet/laptop/desktop */}
      <div className="cupertino-glass no-scrollbar pointer-events-auto flex max-w-[calc(100vw-20px)] items-center gap-1 overflow-x-auto rounded-full px-2 py-1.5">
        <button
          type="button"
          onClick={() => toggle('vistas')}
          className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold transition sm:h-8 ${
            openPop === 'vistas'
              ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Vistas</span>
        </button>

        <div className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => onChangeDisplayMode(displayMode === 'xray' ? 'normal' : 'xray')}
          className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition sm:h-8 ${
            displayMode === 'xray'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
          title="Modo Rayos X"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Rayos X</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeDisplayMode(displayMode === 'isolate' ? 'normal' : 'isolate')}
          className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition sm:h-8 ${
            displayMode === 'isolate'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
          title="Aislar pieza seleccionada"
        >
          <Crosshair className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Aislar</span>
        </button>

        <button
          type="button"
          onClick={onToggleRelated}
          className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition sm:h-8 ${
            showRelated
              ? 'bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] ring-1 ring-[var(--accent-gold)]/35'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
          title="Resaltar estructuras relacionadas"
        >
          <Link2 className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Conexiones</span>
        </button>

        <div className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => toggle('explode')}
          className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition sm:h-8 ${
            openPop === 'explode' || explodeAmount > 0.01
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
          title="Vista explosionada"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Desarmar</span>
        </button>

        <button
          type="button"
          onClick={() => toggle('corte')}
          className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition sm:h-8 ${
            openPop === 'corte' || cutPlane.axis !== 'none'
              ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
          title="Planos anatómicos de corte"
        >
          <Scissors className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Corte</span>
        </button>

        {anim && (
          <button
            type="button"
            onClick={onToggleAnimation}
            className={`flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition sm:h-8 ${
              animationActive
                ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] ring-1 ring-[var(--accent-emerald)]/35'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
            title={anim.tooltip}
          >
            <AnimIcon className="h-3.5 w-3.5" />
            <span>{anim.label}</span>
          </button>
        )}

        <div className="mx-0.5 h-4 w-px shrink-0 bg-[var(--border-subtle)]" />

        <button
          type="button"
          onClick={() => {
            setOpenPop(null);
            onResetAll();
          }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:h-8 sm:w-8"
          title="Restablecer vista (R)"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
