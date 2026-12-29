import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Focus,
  Link2,
  Sparkles,
  Stethoscope,
  Trash2,
  X,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Save,
  BookOpen,
} from 'lucide-react';
import type { SystemDefinition } from '../data/anatomyTypes';
import { useProgress } from '../context/ProgressContext';

interface BoneInspectorProps {
  system: SystemDefinition;
  selectedId: string | null;
  hiddenIds: Set<string>;
  isIsolated: boolean;
  showRelated: boolean;
  tourIndex: number | null;
  desktopVisible: boolean;
  onStartTour: () => void;
  onChangeTourIndex: (idx: number | null) => void;
  onSelect: (id: string) => void;
  onDeselect: () => void;
  onFocus: (id: string) => void;
  onToggleIsolate: () => void;
  onToggleRelated: () => void;
  onToggleHide: (id: string) => void;
  onStartQuizMode: () => void;
  mobileOpen: boolean;
  sheetExpanded: boolean;
  onToggleSheetExpanded: () => void;
  onCloseMobile: () => void;
}

export const BoneInspector: React.FC<BoneInspectorProps> = ({
  system,
  selectedId,
  hiddenIds,
  isIsolated,
  showRelated,
  tourIndex,
  desktopVisible,
  onStartTour,
  onChangeTourIndex,
  onSelect,
  onDeselect,
  onFocus,
  onToggleIsolate,
  onToggleRelated,
  onToggleHide,
  onStartQuizMode,
  mobileOpen,
  sheetExpanded,
  onToggleSheetExpanded,
  onCloseMobile,
}) => {
  const {
    user,
    progressMap,
    notesMap,
    quizAttempts,
    masteredCount,
    studyingCount,
    bookmarkedCount,
    setBoneStatus,
    clearBoneProgress,
    toggleBookmark,
    saveStudyNote,
    deleteStudyNote,
    deleteQuizAttempt,
    signIn,
  } = useProgress();

  const item = selectedId ? system.structureById[selectedId] : null;
  const prog = item ? progressMap[item.id] : undefined;
  const existingNote = item ? notesMap[item.id]?.content ?? '' : '';

  const [noteDraft, setNoteDraft] = useState(existingNote);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setNoteDraft(existingNote);
    setNoteSavedToast(false);
  }, [selectedId, existingNote]);

  const handleSaveNote = async () => {
    if (!item) return;
    setNoteSaving(true);
    try {
      const ok = await saveStudyNote(item.id, noteDraft);
      if (ok) {
        setNoteSavedToast(true);
        setTimeout(() => setNoteSavedToast(false), 2000);
      }
    } finally {
      setNoteSaving(false);
    }
  };

  const renderTourCard = () => {
    if (tourIndex === null || !system.guidedTour[tourIndex]) return null;
    const stop = system.guidedTour[tourIndex];
    return (
      <div className="animate-glass-pop mb-4 rounded-[18px] border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent)]">
              {stop.subtitle}
            </p>
            <h3 className="font-display mt-0.5 text-[22px] leading-tight text-[var(--text-primary)]">
              {stop.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onChangeTourIndex(null)}
            className="rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
            aria-label="Cerrar recorrido guiado"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{stop.description}</p>
        <p className="cupertino-card mt-2.5 rounded-xl px-3 py-2 text-[11px] text-[var(--text-primary)]">
          <strong className="text-[var(--accent)]">Sugerencia:</strong> {stop.studyTip}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={tourIndex === 0}
            onClick={() => onChangeTourIndex(tourIndex - 1)}
            className="cupertino-card flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Anterior
          </button>
          <button
            type="button"
            onClick={() => {
              if (tourIndex < system.guidedTour.length - 1) onChangeTourIndex(tourIndex + 1);
              else onChangeTourIndex(null);
            }}
            className="flex items-center gap-1 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-[11px] font-semibold text-[var(--accent-ink)]"
          >
            {tourIndex < system.guidedTour.length - 1 ? 'Siguiente' : 'Finalizar'}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  const renderOverview = () => {
    const sysMastered = system.structures.filter((s) => progressMap[s.id]?.status === 'mastered').length;
    return (
      <div className="custom-scroll flex-1 overflow-y-auto p-4">
        {renderTourCard()}

        <div className="rounded-[20px] border border-[var(--accent)]/25 bg-gradient-to-br from-[var(--accent-soft)] via-[var(--bg-elevated)] to-[var(--bg-elevated)] p-4 shadow-sm">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/25 bg-[var(--bg-elevated)]/80 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
            <Sparkles className="h-3 w-3" />
            <span>Edición dedicada a Eva</span>
          </div>
          <h2 className="font-display mt-2.5 text-[28px] leading-[1.03] text-[var(--text-primary)]">
            {system.name}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {system.description}
          </p>
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onStartTour}
              className="flex items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-2 text-[11px] font-semibold text-[var(--accent-ink)] shadow-sm transition hover:brightness-110"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Recorrido</span>
            </button>
            <button
              type="button"
              onClick={onStartQuizMode}
              className="cupertino-card flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold text-[var(--text-primary)]"
            >
              <Stethoscope className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Modo Quiz</span>
            </button>
          </div>
        </div>

        {/* Progress */}
        <div className="cupertino-card mt-3.5 rounded-[18px] p-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Progreso en {system.shortName}
            </h3>
            <span className="font-mono-code text-xs font-semibold text-[var(--accent-emerald)]">
              {sysMastered}/{system.structures.length}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-emerald)] transition-all duration-300"
              style={{ width: `${(sysMastered / Math.max(1, system.structures.length)) * 100}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-xl bg-[var(--bg-subtle)] py-2">
              <p className="font-mono-code text-sm font-bold text-[var(--accent-emerald)]">{masteredCount}</p>
              <p className="text-[10px] text-[var(--text-muted)]">Dominados</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] py-2">
              <p className="font-mono-code text-sm font-bold text-[var(--accent)]">{studyingCount}</p>
              <p className="text-[10px] text-[var(--text-muted)]">En estudio</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] py-2">
              <p className="font-mono-code text-sm font-bold text-[var(--accent-gold)]">{bookmarkedCount}</p>
              <p className="text-[10px] text-[var(--text-muted)]">Favoritos</p>
            </div>
          </div>

          {!user && (
            <button
              type="button"
              onClick={() => void signIn()}
              className="mt-3 w-full rounded-full border border-[var(--accent)]/25 bg-[var(--accent-soft)] py-1.5 text-[11px] font-semibold text-[var(--accent)]"
            >
              Inicia sesión para guardar avance y apuntes
            </button>
          )}

          <div className="mt-3.5 space-y-2 border-t border-[var(--border-subtle)] pt-3">
            {system.regionOrder.map((r) => {
              const list = system.structures.filter((s) => s.regionKey === r.key);
              const done = list.filter((s) => progressMap[s.id]?.status === 'mastered').length;
              const pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
              return (
                <div key={r.key}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: r.color }} />
                      {r.label}
                    </span>
                    <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
                      {done}/{list.length}
                    </span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: r.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiz History */}
        <div className="cupertino-card mt-3.5 rounded-[18px] p-3.5">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Historial de Quizzes
          </h3>
          {quizAttempts.length === 0 ? (
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {user
                ? 'Completa una ronda en el Modo Quiz para registrar tu evolución.'
                : 'Practica libremente sin cuenta o inicia sesión para guardar tu historial.'}
            </p>
          ) : (
            <div className="mt-2.5 space-y-1.5">
              {quizAttempts.slice(0, 6).map((att) => {
                const pct = Math.round((att.score / Math.max(1, att.total)) * 100);
                return (
                  <div key={att.id} className="flex items-center justify-between rounded-xl bg-[var(--bg-subtle)] px-2.5 py-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                        {att.mode === 'clinico' ? 'Caso clínico' : att.mode === 'identificar-3d' ? 'Encuentra en 3D' : 'Identifica la pieza'}
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)]">
                        {att.region} · {new Date(att.createdAtMs).toLocaleDateString('es-AR')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono-code text-xs font-bold ${
                          pct >= 80 ? 'text-[var(--accent-emerald)]' : pct >= 50 ? 'text-[var(--accent-gold)]' : 'text-[var(--accent-rose)]'
                        }`}
                      >
                        {att.score}/{att.total}
                      </span>
                      <button
                        type="button"
                        onClick={() => void deleteQuizAttempt(att.id)}
                        className="rounded-full p-1 text-[var(--text-muted)] hover:text-[var(--accent-rose)]"
                        title="Eliminar intento"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderDetail = () => {
    if (!item) return null;
    const isHidden = hiddenIds.has(item.id);
    const validRelated = item.relatedIds
      .map((id) => system.structureById[id])
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return (
      <div className="custom-scroll animate-fade-soft flex-1 overflow-y-auto p-4">
        {renderTourCard()}

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                style={{ backgroundColor: `${item.regionColor}1f`, color: item.regionColor }}
              >
                {item.subgroup}
              </span>
              <span className="font-mono-code rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] text-[var(--text-muted)] empty:hidden">
                {item.fma}
              </span>
            </div>
            <h2 className="font-display mt-2 text-[28px] leading-[1.03] text-[var(--text-primary)]">
              {item.spanishName}
            </h2>
            <p className="font-serif-editorial mt-1 text-sm italic text-[var(--text-muted)]">
              {item.latinName}
            </p>
          </div>
          <button
            type="button"
            onClick={onDeselect}
            className="cupertino-card hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] lg:flex"
            aria-label="Cerrar ficha"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-medium">
          <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--text-secondary)]">{item.divisionLabel}</span>
          <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--text-secondary)]">{item.typeLabel}</span>
        </div>

        {/* 3D Action grid */}
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onFocus(item.id)}
            className="cupertino-card flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <Focus className="h-3.5 w-3.5" />
            <span>Enfocar</span>
          </button>
          <button
            type="button"
            onClick={onToggleIsolate}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium transition ${
              isIsolated
                ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>{isIsolated ? 'Mostrar todo' : 'Aislar'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleRelated}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium transition ${
              showRelated
                ? 'border-[var(--accent-gold)]/45 bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>{item.relatedTitle}</span>
          </button>
          {item.pairId ? (
            <button
              type="button"
              onClick={() => onSelect(item.pairId!)}
              className="cupertino-card flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              <span>{item.laterality === 'derecho' ? 'Ir al izq.' : 'Ir al der.'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleHide(item.id)}
              className="cupertino-card flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium"
            >
              {isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{isHidden ? 'Mostrar' : 'Ocultar'}</span>
            </button>
          )}
        </div>

        {/* Status strip */}
        <div className="mt-3 flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => {
              if (prog?.status === 'studying' && !prog.bookmarked) void clearBoneProgress(item.id);
              else void setBoneStatus(item.id, item.firestoreRegion, 'studying');
            }}
            className={`flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-semibold transition ${
              prog?.status === 'studying'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--accent)]/25'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Estudiando</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (prog?.status === 'mastered') void setBoneStatus(item.id, item.firestoreRegion, 'studying');
              else void setBoneStatus(item.id, item.firestoreRegion, 'mastered');
            }}
            className={`flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-semibold transition ${
              prog?.status === 'mastered'
                ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)] ring-1 ring-[var(--accent-emerald)]/30'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Dominado</span>
          </button>
          <button
            type="button"
            onClick={() => void toggleBookmark(item.id, item.firestoreRegion)}
            className={`flex h-8 w-9 items-center justify-center rounded-full transition ${
              prog?.bookmarked ? 'bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]' : 'text-[var(--text-secondary)]'
            }`}
            title="Marcar como favorito"
          >
            <Bookmark className={`h-3.5 w-3.5 ${prog?.bookmarked ? 'fill-[var(--accent-gold)]' : ''}`} />
          </button>
        </div>

        <div className="my-4 h-px bg-[var(--border-subtle)]" />

        <section>
          <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Descripción</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">{item.description}</p>
        </section>

        <section className="mt-4 border-t border-[var(--border-subtle)] pt-4">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">{item.keyPointsTitle}</h3>
          <ul className="mt-2 space-y-1.5">
            {item.keyPoints.map((pt, i) => (
              <li key={i} className="cupertino-card flex items-start gap-2 rounded-xl px-2.5 py-1.5 text-xs text-[var(--text-secondary)]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </section>

        {validRelated.length > 0 && (
          <section className="mt-4 border-t border-[var(--border-subtle)] pt-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {item.relatedTitle} ({validRelated.length})
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {validRelated.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelect(rel.id)}
                  className="rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-gold)]"
                >
                  {rel.spanishName}
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="mt-4 border-t border-[var(--border-subtle)] pt-4">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">{item.secondaryTitle}</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {item.secondaryItems.map((txt, i) => (
              <span key={i} className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                {txt}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-[18px] border border-[var(--accent-rose)]/28 bg-[var(--accent-rose-soft)] p-3.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-rose)]">
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Correlación Clínica</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">{item.clinicalPearl}</p>
        </section>

        <section className="mt-4 border-t border-[var(--border-subtle)] pb-6 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Mis Apuntes</h3>
            <span className="font-mono-code text-[10px] text-[var(--text-muted)]">{noteDraft.length}/2000</span>
          </div>
          <textarea
            rows={3}
            maxLength={2000}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder={
              user ? 'Escribe tus mnemotecnias o apuntes de clase…' : 'Escribe tus apuntes; al guardar te pediremos iniciar sesión.'
            }
            className="mt-2 w-full resize-none rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/60 focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={noteSaving}
              onClick={() => void handleSaveNote()}
              className="flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-ink)]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{noteSaving ? 'Guardando…' : noteSavedToast ? '¡Guardado!' : 'Guardar apunte'}</span>
            </button>
            {existingNote && (
              <button
                type="button"
                onClick={() => {
                  setNoteDraft('');
                  void deleteStudyNote(item.id);
                }}
                className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium text-[var(--accent-rose)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Borrar</span>
              </button>
            )}
          </div>
        </section>
      </div>
    );
  };

  return (
    <>
      {/* Laptop / Desktop floating right glass island */}
      <aside
        className={`cupertino-glass transition-spring absolute bottom-20 right-3.5 top-[76px] z-20 hidden w-[316px] overflow-hidden rounded-[22px] lg:block xl:w-[376px] ${
          desktopVisible ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-[410px] opacity-0'
        }`}
      >
        <div className="flex h-full flex-col">{item ? renderDetail() : renderOverview()}</div>
      </aside>

      {/* Tablet (md..lg) right glass drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 hidden justify-end p-3 md:flex lg:hidden">
          <div className="animate-fade-soft fixed inset-0 bg-black/25 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <div className="animate-glass-pop cupertino-glass-strong relative z-10 flex h-full w-[340px] flex-col overflow-hidden rounded-[24px]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <span className="font-display text-lg text-[var(--text-primary)]">{item ? 'Lámina Anatómica' : system.shortName}</span>
              <button type="button" onClick={onCloseMobile} className="rounded-full p-1 text-[var(--text-muted)]" aria-label="Cerrar panel">
                <X className="h-4 w-4" />
              </button>
            </div>
            {item ? renderDetail() : renderOverview()}
          </div>
        </div>
      )}

      {/* Phone (< md) Cupertino Bottom Sheet with Peek & Expand */}
      {mobileOpen && (
        <div className="fixed inset-x-2 bottom-2 z-40 flex flex-col md:hidden pb-safe">
          <div
            className={`cupertino-glass-strong transition-spring flex flex-col overflow-hidden rounded-[26px] ${
              sheetExpanded ? 'h-[80dvh]' : 'h-[37dvh]'
            }`}
          >
            {/* Drag / Expand handle bar */}
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2">
              <div className="w-7 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={onToggleSheetExpanded}
                className="flex flex-1 items-center gap-2 text-left"
              >
                <span className="mx-auto flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-[10px] font-semibold text-[var(--text-secondary)]">
                  {sheetExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
                  {sheetExpanded ? 'Reducir' : 'Expandir ficha'}
                </span>
              </button>
              <button
                type="button"
                onClick={onCloseMobile}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                aria-label="Cerrar ficha"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {item ? renderDetail() : renderOverview()}
          </div>
        </div>
      )}
    </>
  );
};
