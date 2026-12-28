import React from 'react';
import { X, Heart, ExternalLink, ShieldAlert } from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="custom-scroll max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-rose-400">
              <Heart className="h-3 w-3 fill-rose-400" />
              <span>Proyecto educativo abierto</span>
            </div>
            <h2 className="font-serif-editorial mt-2 text-2xl font-semibold text-[var(--text-primary)]">
              EVA Atlas
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Creado especialmente para <strong>Eva</strong> en su camino por la medicina, y
              compartido de forma abierta para estudiantes de 1.º y 2.º año.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            aria-label="Cerrar ventana"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3.5">
            <h3 className="font-bold text-[var(--text-primary)]">Atribución del modelo 3D</h3>
            <p className="mt-1.5">
              El modelo anatómico del sistema esquelético (242 estructuras) deriva de{' '}
              <strong>BodyParts3D 3.0</strong>, © The Database Center for Life Science (DBCLS),
              licenciado bajo{' '}
              <a
                href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--accent)] hover:underline"
              >
                CC BY-SA 2.1 Japan
                <ExternalLink className="h-3 w-3" />
              </a>
              .
            </p>
            <p className="mt-1.5">
              La optimización web y compresión de la malla provienen del proyecto abierto{' '}
              <a
                href="https://github.com/organui/skeleton-3d"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--accent)] hover:underline"
              >
                organui/skeleton-3d
                <ExternalLink className="h-3 w-3" />
              </a>
              . El archivo adaptado <code>skeleton.glb</code> conserva la licencia CC BY-SA 2.1 JP,
              mientras el código fuente original de EVA Atlas se publica bajo licencia{' '}
              <strong>MIT</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3.5">
            <h3 className="font-bold text-[var(--text-primary)]">Atajos de teclado</h3>
            <ul className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
              <li>
                <kbd className="font-mono-code rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  /
                </kbd>{' '}
                Buscar hueso
              </li>
              <li>
                <kbd className="font-mono-code rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  R
                </kbd>{' '}
                Restablecer vista
              </li>
              <li>
                <kbd className="font-mono-code rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  Esc
                </kbd>{' '}
                Deseleccionar pieza
              </li>
              <li>
                <kbd className="font-mono-code rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  Arrastrar
                </kbd>{' '}
                Orbitar 360°
              </li>
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p className="text-[11px] text-[var(--text-primary)]">
              <strong>Nota académica:</strong> Esta es una herramienta educativa de apoyo. No
              reemplaza libros de referencia (Latarjet, Moore, Rouvière, Netter) ni posee uso
              diagnóstico o clínico. El modelo base no incluye cóccix, dientes ni huesecillos del
              oído.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-[var(--accent)] py-2 text-xs font-bold text-slate-950"
        >
          Volver al Atlas
        </button>
      </div>
    </div>
  );
};
