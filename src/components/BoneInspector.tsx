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
  Save,
  BookOpen,
} from 'lucide-react';
import { BONE_BY_ID, BONES, BONES_BY_REGION, REGION_ORDER, getRegionColorHex } from '../data/skeletal/bones';
import {
  BONE_TYPE_LABELS,
  DIVISION_LABELS,
  REGION_LABELS,
} from '../data/skeletal/types';
import { GUIDED_TOUR } from '../data/skeletal/quizAndTour';
import { useProgress } from '../context/ProgressContext';

interface BoneInspectorProps {
  selectedBoneId: string | null;
  hiddenIds: Set<string>;
  isIsolated: boolean;
  showArticulations: boolean;
  tourIndex: number | null;
  onStartTour: () => void;
  onChangeTourIndex: (idx: number | null) => void;
  onSelectBone: (boneId: string) => void;
  onDeselect: () => void;
  onFocusBone: (boneId: string) => void;
  onToggleIsolate: () => void;
  onToggleArticulations: () => void;
  onToggleHideBone: (boneId: string) => void;
  onStartQuizMode: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const BoneInspector: React.FC<BoneInspectorProps> = ({
  selectedBoneId,
  hiddenIds,
  isIsolated,
  showArticulations,
  tourIndex,
  onStartTour,
  onChangeTourIndex,
  onSelectBone,
  onDeselect,
  onFocusBone,
  onToggleIsolate,
  onToggleArticulations,
  onToggleHideBone,
  onStartQuizMode,
  mobileOpen,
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

  const bone = selectedBoneId ? BONE_BY_ID[selectedBoneId] : null;
  const prog = bone ? progressMap[bone.id] : undefined;
  const existingNote = bone ? notesMap[bone.id]?.content ?? '' : '';

  const [noteDraft, setNoteDraft] = useState(existingNote);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setNoteDraft(existingNote);
    setNoteSavedToast(false);
  }, [selectedBoneId, existingNote]);

  const handleSaveNote = async () => {
    if (!bone) return;
    setNoteSaving(true);
    try {
      const ok = await saveStudyNote(bone.id, noteDraft);
      if (ok) {
        setNoteSavedToast(true);
        setTimeout(() => setNoteSavedToast(false), 2000);
      }
    } finally {
      setNoteSaving(false);
    }
  };

  const renderTourCard = () => {
    if (tourIndex === null) return null;
    const stop = GUIDED_TOUR[tourIndex];
    return (
      <div className="mb-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
              {stop.subtitle}
            </p>
            <h3 className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">{stop.title}</h3>
          </div>
          <button
            type="button"
            onClick={() => onChangeTourIndex(null)}
            className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            aria-label="Cerrar recorrido guiado"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{stop.description}</p>
        <p className="mt-2 rounded-lg bg-[var(--bg-elevated)]/70 px-2.5 py-2 text-[11px] text-[var(--text-primary)]">
          <strong>Tip:</strong> {stop.studyTip}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={tourIndex === 0}
            onClick={() => onChangeTourIndex(tourIndex - 1)}
            className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Anterior
          </button>
          <button
            type="button"
            onClick={() => {
              if (tourIndex < GUIDED_TOUR.length - 1) onChangeTourIndex(tourIndex + 1);
              else onChangeTourIndex(null);
            }}
            className="flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-slate-950"
          >
            {tourIndex < GUIDED_TOUR.length - 1 ? 'Siguiente parada' : 'Finalizar recorrido'}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  const renderOverview = () => (
    <div className="custom-scroll flex-1 overflow-y-auto p-4">
      {renderTourCard()}

      {/* Dedication Welcome Card */}
      <div className="rounded-2xl border border-[var(--accent)]/25 bg-gradient-to-br from-[var(--accent)]/12 via-[var(--bg-elevated)] to-[var(--bg-elevated)] p-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
          <Sparkles className="h-3 w-3" />
          <span>Hecho para Eva</span>
        </div>
        <h2 className="font-serif-editorial mt-2.5 text-xl font-semibold leading-tight text-[var(--text-primary)]">
          Atlas Óseo Interactivo
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          Haz clic en cualquier hueso, cartílago costal o disco intervertebral del modelo 3D para
          ver su descripción, reparos anatómicos, inserciones musculares y correlación clínica.
        </p>
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onStartTour}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-110"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Recorrido guiado</span>
          </button>
          <button
            type="button"
            onClick={onStartQuizMode}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Modo Quiz</span>
          </button>
        </div>
      </div>

      {/* Progress summary */}
      <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Tu Progreso
          </h3>
          <span className="font-mono-code text-xs font-semibold text-emerald-500">
            {Math.round((masteredCount / BONES.length) * 100)}%
          </span>
        </div>

        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${(masteredCount / BONES.length) * 100}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-[var(--bg-subtle)]/70 p-2">
            <p className="font-mono-code text-sm font-bold text-emerald-500">{masteredCount}</p>
            <p className="text-[10px] text-[var(--text-muted)]">Dominados</p>
          </div>
          <div className="rounded-lg bg-[var(--bg-subtle)]/70 p-2">
            <p className="font-mono-code text-sm font-bold text-sky-400">{studyingCount}</p>
            <p className="text-[10px] text-[var(--text-muted)]">En estudio</p>
          </div>
          <div className="rounded-lg bg-[var(--bg-subtle)]/70 p-2">
            <p className="font-mono-code text-sm font-bold text-amber-400">{bookmarkedCount}</p>
            <p className="text-[10px] text-[var(--text-muted)]">Favoritos</p>
          </div>
        </div>

        {!user && (
          <button
            type="button"
            onClick={() => void signIn()}
            className="mt-3 w-full rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] py-1.5 text-[11px] font-semibold text-[var(--accent)] hover:brightness-110"
          >
            Inicia sesión con Google para guardar tu avance y apuntes
          </button>
        )}

        {/* Regional Breakdown */}
        <div className="mt-3.5 space-y-2 border-t border-[var(--border-subtle)] pt-3">
          {REGION_ORDER.map((r) => {
            const total = BONES_BY_REGION[r].length;
            const done = BONES_BY_REGION[r].filter((b) => progressMap[b.id]?.status === 'mastered').length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            return (
              <div key={r}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: getRegionColorHex(r) }}
                    />
                    {REGION_LABELS[r]}
                  </span>
                  <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
                    {done}/{total}
                  </span>
                </div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, backgroundColor: getRegionColorHex(r) }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Quiz History */}
      <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Historial de Quizzes
        </h3>
        {quizAttempts.length === 0 ? (
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
            {user
              ? 'Todavía no guardaste intentos de cuestionario. Completa una ronda en el Modo Quiz para ver tu evolución.'
              : 'Puedes hacer cuestionarios libremente en modo invitado o iniciar sesión para guardar tu historial.'}
          </p>
        ) : (
          <div className="mt-2.5 space-y-2">
            {quizAttempts.slice(0, 8).map((att) => {
              const pct = Math.round((att.score / Math.max(1, att.total)) * 100);
              return (
                <div
                  key={att.id}
                  className="flex items-center justify-between rounded-lg bg-[var(--bg-subtle)]/60 px-2.5 py-2"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                      {att.mode === 'clinico'
                        ? 'Caso clínico'
                        : att.mode === 'identificar-3d'
                          ? 'Encuentra en 3D'
                          : 'Identifica la pieza'}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)]">
                      {att.region} · {new Date(att.createdAtMs).toLocaleDateString('es-AR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono-code text-xs font-bold ${
                        pct >= 80 ? 'text-emerald-500' : pct >= 50 ? 'text-amber-400' : 'text-rose-400'
                      }`}
                    >
                      {att.score}/{att.total}
                    </span>
                    <button
                      type="button"
                      onClick={() => void deleteQuizAttempt(att.id)}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-rose-400"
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

  const renderBoneDetail = () => {
    if (!bone) return null;
    const isHidden = hiddenIds.has(bone.id);
    const validArticulations = bone.articulations
      .map((id) => BONE_BY_ID[id])
      .filter((b): b is NonNullable<typeof b> => Boolean(b));

    return (
      <div className="custom-scroll flex-1 overflow-y-auto p-4">
        {renderTourCard()}

        {/* Header badges */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: `${getRegionColorHex(bone.region)}22`,
                  color: getRegionColorHex(bone.region),
                }}
              >
                {bone.subgroup}
              </span>
              <span className="font-mono-code rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                {bone.fma}
              </span>
            </div>
            <h2 className="font-serif-editorial mt-2 text-xl font-semibold leading-tight text-[var(--text-primary)]">
              {bone.spanishName}
            </h2>
            <p className="font-serif-editorial mt-0.5 text-sm italic text-[var(--text-muted)]">
              {bone.latinName}
            </p>
            {bone.synonyms.length > 0 && (
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Sinónimos: {bone.synonyms.join(' · ')}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onDeselect}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Cerrar ficha"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Metadata chips */}
        <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-medium">
          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 text-[var(--text-secondary)]">
            {DIVISION_LABELS[bone.division]}
          </span>
          <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 text-[var(--text-secondary)]">
            {BONE_TYPE_LABELS[bone.boneType]}
          </span>
          {bone.laterality !== 'impar' && (
            <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 capitalize text-[var(--text-secondary)]">
              {bone.laterality}
            </span>
          )}
        </div>

        {/* 3D Action toolbar */}
        <div className="mt-3.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onFocusBone(bone.id)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px] font-medium hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Focus className="h-3.5 w-3.5" />
            <span>Enfocar</span>
          </button>
          <button
            type="button"
            onClick={onToggleIsolate}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
              isIsolated
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>{isIsolated ? 'Mostrar todo' : 'Aislar'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleArticulations}
            className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
              showArticulations
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            <span>Articulaciones</span>
          </button>
          {bone.pairId ? (
            <button
              type="button"
              onClick={() => onSelectBone(bone.pairId!)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px] font-medium hover:border-[var(--border-strong)]"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              <span>{bone.laterality === 'derecho' ? 'Ir al izquierdo' : 'Ir al derecho'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleHideBone(bone.id)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px] font-medium hover:border-[var(--border-strong)]"
            >
              {isHidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{isHidden ? 'Mostrar' : 'Ocultar'}</span>
            </button>
          )}
        </div>

        {/* Study status actions */}
        <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5">
          <button
            type="button"
            onClick={() => {
              if (prog?.status === 'studying' && !prog.bookmarked) {
                void clearBoneProgress(bone.id);
              } else {
                void setBoneStatus(bone.id, bone.region, 'studying');
              }
            }}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
              prog?.status === 'studying'
                ? 'bg-sky-500/20 text-sky-400'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Estudiando</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (prog?.status === 'mastered') {
                void setBoneStatus(bone.id, bone.region, 'studying');
              } else {
                void setBoneStatus(bone.id, bone.region, 'mastered');
              }
            }}
            className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
              prog?.status === 'mastered'
                ? 'bg-emerald-500/20 text-emerald-500'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Dominado</span>
          </button>
          <button
            type="button"
            onClick={() => void toggleBookmark(bone.id, bone.region)}
            className={`flex h-8 w-9 items-center justify-center rounded-lg transition ${
              prog?.bookmarked
                ? 'bg-amber-500/20 text-amber-400'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
            title="Marcar como favorito"
          >
            <Bookmark className={`h-4 w-4 ${prog?.bookmarked ? 'fill-amber-400' : ''}`} />
          </button>
        </div>

        {/* Description */}
        <section className="mt-4">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Descripción Anatómica
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
            {bone.description}
          </p>
        </section>

        {/* Landmarks */}
        <section className="mt-4">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Accidentes Óseos Clave
          </h3>
          <ul className="mt-1.5 space-y-1">
            {bone.landmarks.map((l, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Articulations */}
        {validArticulations.length > 0 && (
          <section className="mt-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Articulaciones ({validArticulations.length})
            </h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {validArticulations.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onSelectBone(art.id)}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-500 transition hover:bg-amber-500/20"
                >
                  {art.spanishName}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Muscle Attachments */}
        <section className="mt-4">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Inserciones Musculares Principales
          </h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {bone.muscleAttachments.map((m, idx) => (
              <span
                key={idx}
                className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
              >
                {m}
              </span>
            ))}
          </div>
        </section>

        {/* Clinical Pearl */}
        <section className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-400">
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Correlación Clínica</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-primary)]">
            {bone.clinicalPearl}
          </p>
        </section>

        {/* Personal Notes */}
        <section className="mt-4 pb-6">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Mis Apuntes
            </h3>
            <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
              {noteDraft.length}/2000
            </span>
          </div>
          <textarea
            rows={4}
            maxLength={2000}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder={
              user
                ? 'Escribe aquí tus mnemotecnias, dudas o apuntes de clase…'
                : 'Escribe tus apuntes; al guardar te pediremos iniciar sesión con Google.'
            }
            className="mt-1.5 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={noteSaving}
              onClick={() => void handleSaveNote()}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{noteSaving ? 'Guardando…' : noteSavedToast ? '¡Guardado!' : 'Guardar apunte'}</span>
            </button>
            {existingNote && (
              <button
                type="button"
                onClick={() => {
                  setNoteDraft('');
                  void deleteStudyNote(bone.id);
                }}
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-rose-400 hover:bg-rose-500/10"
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

  const panelBody = (
    <div className="flex h-full flex-col bg-[var(--bg-panel)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5 lg:hidden">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          {bone ? 'Ficha Anatómica' : 'Resumen'}
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          aria-label="Cerrar panel"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {bone ? renderBoneDetail() : renderOverview()}
    </div>
  );

  return (
    <>
      <aside className="hidden h-full w-80 shrink-0 border-l border-[var(--border-subtle)] xl:w-96 lg:block">
        {panelBody}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div className="flex-1 bg-black/50 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <div className="h-full w-80 max-w-[90vw] border-l border-[var(--border-strong)] shadow-2xl">
            {panelBody}
          </div>
        </div>
      )}
    </>
  );
};
