import React from 'react';
import { X, Heart, ExternalLink, ShieldAlert } from 'lucide-react';
import { MACRO_SYSTEM_LIST, SYSTEM_LIST, SYSTEM_REGISTRY, TOTAL_STRUCTURE_COUNT } from '../data/systems';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="animate-fade-soft fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm">
      <div className="animate-glass-pop cupertino-glass-strong custom-scroll max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-[26px] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
              <Heart className="h-3 w-3 fill-[var(--accent)]" />
              <span>Proyecto educativo abierto</span>
            </div>
            <h2 className="font-display mt-2.5 text-[34px] leading-none text-[var(--text-primary)]">
              EVA Atlas
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Creado especialmente para <strong>Eva</strong> en su camino por la medicina. Incluye{' '}
              <strong>{MACRO_SYSTEM_LIST.length} sistemas</strong>,{' '}
              <strong>{SYSTEM_LIST.length} láminas 3D interactivas</strong> y{' '}
              <strong>{TOTAL_STRUCTURE_COUNT} estructuras</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cupertino-card rounded-full p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Cerrar ventana"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="cupertino-card rounded-[18px] p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-primary)]">
              Atribución de modelos 3D (BodyParts3D / OrganUI / HRA)
            </h3>
            <p className="mt-1.5 text-[11px]">
              Código fuente original bajo licencia <strong>MIT</strong>. Cada modelo 3D conserva su licencia Creative Commons o dominio público original (CC BY 4.0, CC BY-SA 2.1 JP, CC BY-SA 4.0 y CC0 1.0):
            </p>
            <div className="mt-3 space-y-3">
              {MACRO_SYSTEM_LIST.map((macro) => (
                <div key={macro.id}>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: macro.accentHex }} />
                    <span>{macro.name}</span>
                  </p>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {macro.systemIds.map((id) => {
                      const sys = SYSTEM_REGISTRY[id];
                      return (
                        <div key={sys.id} className="rounded-xl bg-[var(--bg-subtle)] px-2.5 py-2 text-[10.5px]">
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate font-semibold text-[var(--text-primary)]">
                              {sys.shortName} ({sys.structures.length})
                            </span>
                            <a
                              href={sys.attribution.licenseUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-0.5 font-medium text-[var(--accent)] hover:underline"
                            >
                              {sys.attribution.licenseName.replace(' Japan', ' JP')}
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          </div>
                          <p className="mt-0.5 truncate text-[10px] text-[var(--text-muted)]">
                            <a href={sys.attribution.repoUrl} target="_blank" rel="noopener noreferrer" className="underline">
                              {sys.attribution.datasetLabel}
                            </a>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cupertino-card rounded-[18px] p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-primary)]">
              Atajos de teclado y gestos
            </h3>
            <ul className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
              <li><kbd className="font-mono-code rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">/</kbd> Buscar en todo el atlas</li>
              <li><kbd className="font-mono-code rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">I</kbd> Modo inmersivo</li>
              <li><kbd className="font-mono-code rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">R</kbd> Restablecer vista</li>
              <li><kbd className="font-mono-code rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">Pellizcar</kbd> Zoom táctil</li>
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-[18px] border border-[var(--accent-gold)]/30 bg-[var(--accent-gold-soft)] p-3.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
            <p className="text-[11px] text-[var(--text-primary)]">
              <strong>Nota académica:</strong> Herramienta educativa de apoyo. No sustituye bibliografía oficial (Latarjet, Moore, Rouvière, Netter) ni posee fines diagnósticos.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-full bg-[var(--accent)] py-2.5 text-xs font-semibold text-[var(--accent-ink)]"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
};
