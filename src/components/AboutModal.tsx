import React from 'react';
import { X, Heart, ExternalLink, ShieldAlert } from 'lucide-react';

interface AboutModalProps {
  open: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="animate-fade-soft fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-sm">
      <div className="animate-glass-pop cupertino-glass-strong custom-scroll max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-[26px] p-6">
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
              Creado especialmente para <strong>Eva</strong> en su camino por la medicina, y
              compartido de forma abierta para estudiantes de 1.º y 2.º año.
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

        <div className="mt-5 space-y-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="cupertino-card rounded-[18px] p-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
              Atribución del modelo 3D
            </h3>
            <p className="mt-2">
              El modelo anatómico del sistema esquelético (242 estructuras) deriva de{' '}
              <strong>BodyParts3D 3.0</strong>, © The Database Center for Life Science (DBCLS),
              licenciado bajo{' '}
              <a
                href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-medium text-[var(--accent)] hover:underline"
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
                className="inline-flex items-center gap-0.5 font-medium text-[var(--accent)] hover:underline"
              >
                organui/skeleton-3d
                <ExternalLink className="h-3 w-3" />
              </a>
              . El archivo adaptado <code>skeleton.glb</code> conserva la licencia CC BY-SA 2.1 JP,
              mientras el código fuente original de EVA Atlas se publica bajo licencia{' '}
              <strong>MIT</strong>.
            </p>
          </div>

          <div className="cupertino-card rounded-[18px] p-4">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
              Atajos de teclado
            </h3>
            <ul className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
              <li>
                <kbd className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  /
                </kbd>{' '}
                Buscar hueso
              </li>
              <li>
                <kbd className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  I
                </kbd>{' '}
                Modo inmersivo
              </li>
              <li>
                <kbd className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  R
                </kbd>{' '}
                Restablecer vista
              </li>
              <li>
                <kbd className="font-mono-code rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">
                  Esc
                </kbd>{' '}
                Salir / deseleccionar
              </li>
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-[18px] border border-[var(--accent-gold)]/30 bg-[var(--accent-gold-soft)] p-3.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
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
          className="mt-5 w-full rounded-full bg-[var(--accent)] py-2.5 text-xs font-semibold text-[var(--accent-ink)] shadow-sm transition hover:brightness-110"
        >
          Volver al Atlas
        </button>
      </div>
    </div>
  );
};
