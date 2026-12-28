import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  Trophy,
  RotateCcw,
  Save,
  MousePointerClick,
  ListChecks,
  Stethoscope,
  Flame,
  X,
} from 'lucide-react';
import { BONES, BONES_BY_REGION, REGION_ORDER } from '../data/skeletal/bones';
import { CLINICAL_QUESTIONS } from '../data/skeletal/quizAndTour';
import { REGION_LABELS, type BoneRecord, type BoneRegion, type QuizMode } from '../data/skeletal/types';
import { useProgress } from '../context/ProgressContext';

interface QuizPanelProps {
  onFocusBone: (boneId: string) => void;
  onHighlightTarget: (boneId: string | null) => void;
  onFlashBone: (boneId: string, correct: boolean) => void;
  lastClickedBoneId: { boneId: string; nonce: number } | null;
  onExitQuiz: () => void;
  desktopVisible: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface GeneratedQuestion {
  targetBone: BoneRecord;
  options: { id: string; label: string }[];
  vignette?: string;
  questionText: string;
  explanation: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizPanel: React.FC<QuizPanelProps> = ({
  onFocusBone,
  onHighlightTarget,
  onFlashBone,
  lastClickedBoneId,
  onExitQuiz,
  desktopVisible,
  mobileOpen,
  onCloseMobile,
}) => {
  const { missedBoneIdsSet, saveQuizAttempt, user } = useProgress();

  const [quizMode, setQuizMode] = useState<QuizMode>('opcion-multiple');
  const [scope, setScope] = useState<string>('todo');
  const [roundSize, setRoundSize] = useState<number>(8);

  const [sessionActive, setSessionActive] = useState(false);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [answered, setAnswered] = useState<{ correct: boolean; pickedId: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [saving, setSaving] = useState(false);

  const lastHandledNonceRef = useRef<number>(0);

  const currentQ = questions[currentIdx] ?? null;

  const buildQuestions = useCallback((): GeneratedQuestion[] => {
    if (quizMode === 'clinico') {
      let pool = CLINICAL_QUESTIONS;
      if (scope !== 'todo' && scope !== 'errores') {
        pool = pool.filter((q) => q.region === (scope as BoneRegion));
      } else if (scope === 'errores' && missedBoneIdsSet.size > 0) {
        const subset = pool.filter((q) => missedBoneIdsSet.has(q.targetBoneId));
        if (subset.length > 0) pool = subset;
      }
      const picked = shuffle(pool).slice(0, Math.min(roundSize, pool.length));
      return picked.map((q) => {
        const targetBone = BONES.find((b) => b.id === q.targetBoneId)!;
        return {
          targetBone,
          options: shuffle(q.options),
          vignette: q.vignette,
          questionText: q.question,
          explanation: q.explanation,
        };
      });
    }

    let pool: BoneRecord[] =
      scope === 'errores' && missedBoneIdsSet.size > 0
        ? BONES.filter((b) => missedBoneIdsSet.has(b.id))
        : scope === 'todo'
          ? BONES
          : BONES_BY_REGION[scope as BoneRegion] ?? BONES;

    if (pool.length < 4) pool = BONES;
    const picked = shuffle(pool).slice(0, Math.min(roundSize, pool.length));

    return picked.map((target) => {
      const sameRegionPool = BONES_BY_REGION[target.region].filter((b) => b.id !== target.id);
      const distractors = shuffle(sameRegionPool).slice(0, 3);
      return {
        targetBone: target,
        options: shuffle([target, ...distractors]).map((b) => ({
          id: b.id,
          label: b.spanishName,
        })),
        questionText:
          quizMode === 'identificar-3d'
            ? `Encuentra y haz clic en el modelo 3D:`
            : '¿Qué estructura anatómica está resaltada en el modelo 3D?',
        explanation: `${target.spanishName} (${target.latinName}). ${target.clinicalPearl}`,
      };
    });
  }, [quizMode, scope, roundSize, missedBoneIdsSet]);

  const startSession = () => {
    const qs = buildQuestions();
    if (qs.length === 0) return;
    setQuestions(qs);
    setCurrentIdx(0);
    setScore(0);
    setStreak(0);
    setMissedIds([]);
    setAnswered(null);
    setFinished(false);
    setSavedOk(false);
    setSessionActive(true);
  };

  useEffect(() => {
    if (!sessionActive || finished || !currentQ) {
      onHighlightTarget(null);
      return;
    }
    if (quizMode === 'opcion-multiple') {
      onHighlightTarget(currentQ.targetBone.id);
      onFocusBone(currentQ.targetBone.id);
    } else if (quizMode === 'identificar-3d') {
      onHighlightTarget(null);
    } else if (quizMode === 'clinico') {
      if (answered) {
        onHighlightTarget(currentQ.targetBone.id);
        onFocusBone(currentQ.targetBone.id);
      } else {
        onHighlightTarget(null);
      }
    }
  }, [sessionActive, finished, currentQ, quizMode, answered, onHighlightTarget, onFocusBone]);

  useEffect(() => {
    if (
      !sessionActive ||
      finished ||
      answered ||
      quizMode !== 'identificar-3d' ||
      !currentQ ||
      !lastClickedBoneId
    ) {
      return;
    }
    if (lastClickedBoneId.nonce === lastHandledNonceRef.current) return;
    lastHandledNonceRef.current = lastClickedBoneId.nonce;

    const pickedId = lastClickedBoneId.boneId;
    const isCorrect =
      pickedId === currentQ.targetBone.id ||
      (currentQ.targetBone.pairId !== undefined && pickedId === currentQ.targetBone.pairId);

    setAnswered({ correct: isCorrect, pickedId });
    onFlashBone(pickedId, isCorrect);
    onHighlightTarget(currentQ.targetBone.id);

    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
      setMissedIds((prev) => [...prev, currentQ.targetBone.id]);
    }
  }, [lastClickedBoneId, sessionActive, finished, answered, quizMode, currentQ, onFlashBone, onHighlightTarget]);

  const handleOptionPick = (optionId: string) => {
    if (!currentQ || answered) return;
    const isCorrect = optionId === currentQ.targetBone.id;
    setAnswered({ correct: isCorrect, pickedId: optionId });
    onFlashBone(currentQ.targetBone.id, isCorrect);
    if (quizMode === 'clinico') {
      onHighlightTarget(currentQ.targetBone.id);
      onFocusBone(currentQ.targetBone.id);
    }
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
      setMissedIds((prev) => [...prev, currentQ.targetBone.id]);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
      onHighlightTarget(null);
    } else {
      setCurrentIdx((i) => i + 1);
      setAnswered(null);
    }
  };

  const handleSaveResult = async () => {
    setSaving(true);
    try {
      const ok = await saveQuizAttempt({
        mode: quizMode,
        region: scope,
        score,
        total: questions.length,
        missedBoneIds: missedIds,
      });
      if (ok) setSavedOk(true);
    } finally {
      setSaving(false);
    }
  };

  const body = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
        <div>
          <h2 className="font-display text-[22px] leading-none text-[var(--text-primary)]">
            Autoevaluación 3D
          </h2>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]">
            Práctica de 1.º y 2.º año
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onHighlightTarget(null);
            onExitQuiz();
            onCloseMobile();
          }}
          className="rounded-full p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          aria-label="Salir del quiz"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="custom-scroll flex-1 overflow-y-auto p-4">
        {!sessionActive ? (
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Modalidad
              </label>
              <div className="mt-2 space-y-2">
                {(
                  [
                    {
                      id: 'opcion-multiple',
                      label: 'Identifica la pieza',
                      desc: 'Resaltamos el hueso en 3D y eliges el nombre correcto.',
                      icon: ListChecks,
                    },
                    {
                      id: 'identificar-3d',
                      label: 'Encuentra en 3D',
                      desc: 'Te pedimos una estructura y haces clic directamente sobre ella.',
                      icon: MousePointerClick,
                    },
                    {
                      id: 'clinico',
                      label: 'Casos clínicos',
                      desc: '26 viñetas de fracturas, lesiones nerviosas y reparos de examen.',
                      icon: Stethoscope,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = quizMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setQuizMode(item.id)}
                      className={`flex w-full items-start gap-3 rounded-[18px] border p-3.5 text-left transition ${
                        active
                          ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] shadow-sm'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      />
                      <div>
                        <p className="text-xs font-semibold text-[var(--text-primary)]">{item.label}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Región / alcance
              </label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent)]/60 focus:outline-none"
              >
                <option value="todo">Todo el esqueleto</option>
                {REGION_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {REGION_LABELS[r]}
                  </option>
                ))}
                {missedBoneIdsSet.size > 0 && (
                  <option value="errores">
                    Repaso de errores ({missedBoneIdsSet.size})
                  </option>
                )}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Preguntas por ronda
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
                {[5, 8, 12].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRoundSize(n)}
                    className={`rounded-full py-1.5 text-xs font-semibold transition ${
                      roundSize === n
                        ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--accent)]/25'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={startSession}
              className="w-full rounded-full bg-[var(--accent)] py-2.5 text-xs font-semibold text-[var(--accent-ink)] shadow-md transition hover:brightness-110"
            >
              Comenzar ronda
            </button>
          </div>
        ) : finished ? (
          <div className="animate-glass-pop space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <h3 className="font-display text-[28px] leading-tight text-[var(--text-primary)]">
                ¡Ronda completada!
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Obtuviste{' '}
                <strong className="text-[var(--accent-emerald)]">
                  {score} de {questions.length}
                </strong>{' '}
                ({Math.round((score / Math.max(1, questions.length)) * 100)}%).
              </p>
            </div>

            {missedIds.length > 0 && (
              <div className="cupertino-card rounded-[18px] p-3.5 text-left">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-rose)]">
                  Para repasar ({missedIds.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {Array.from(new Set(missedIds)).map((id) => {
                    const b = BONES.find((x) => x.id === id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onFocusBone(id)}
                        className="rounded-full bg-[var(--accent-rose-soft)] px-2.5 py-1 text-[10px] font-medium text-[var(--accent-rose)] transition hover:brightness-95"
                      >
                        {b?.spanishName ?? id}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={saving || savedOk}
              onClick={() => void handleSaveResult()}
              className={`flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition ${
                savedOk
                  ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                  : 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm hover:brightness-110'
              }`}
            >
              {savedOk ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              <span>
                {savedOk
                  ? 'Resultado guardado en tu cuenta'
                  : saving
                    ? 'Guardando…'
                    : user
                      ? 'Guardar resultado'
                      : 'Iniciar sesión y guardar'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={startSession}
                className="cupertino-card flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Otra ronda
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionActive(false);
                  setFinished(false);
                  onHighlightTarget(null);
                }}
                className="cupertino-card rounded-full py-2 text-xs font-medium"
              >
                Cambiar modo
              </button>
            </div>
          </div>
        ) : currentQ ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono-code font-semibold text-[var(--text-secondary)]">
                Pregunta {currentIdx + 1}/{questions.length}
              </span>
              <div className="flex items-center gap-3">
                {streak > 1 && (
                  <span className="flex items-center gap-0.5 font-mono-code text-[11px] font-bold text-[var(--accent-gold)]">
                    <Flame className="h-3.5 w-3.5" />
                    {streak}
                  </span>
                )}
                <span className="font-mono-code font-bold text-[var(--accent-emerald)]">
                  {score} pts
                </span>
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${((currentIdx + (answered ? 1 : 0)) / questions.length) * 100}%` }}
              />
            </div>

            {currentQ.vignette && (
              <div className="cupertino-card rounded-[18px] p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
                {currentQ.vignette}
              </div>
            )}

            <div>
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                {currentQ.questionText}
              </p>
              {quizMode === 'identificar-3d' && (
                <div className="mt-2.5 rounded-[18px] border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5 text-center">
                  <p className="font-display text-[26px] leading-tight text-[var(--text-primary)]">
                    {currentQ.targetBone.spanishName}
                  </p>
                  <p className="font-serif-editorial text-xs italic text-[var(--accent)]">
                    {currentQ.targetBone.latinName}
                  </p>
                  {!answered && (
                    <p className="mt-2 text-[11px] text-[var(--text-secondary)]">
                      Gira y toca la pieza en el visor 3D (se acepta lado derecho o izquierdo).
                    </p>
                  )}
                </div>
              )}
            </div>

            {quizMode !== 'identificar-3d' && (
              <div className="space-y-2">
                {currentQ.options.map((opt) => {
                  const isPicked = answered?.pickedId === opt.id;
                  const isTarget = opt.id === currentQ.targetBone.id;
                  let style =
                    'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]/50';
                  if (answered) {
                    if (isTarget)
                      style = 'border-[var(--accent-emerald)]/60 bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]';
                    else if (isPicked && !answered.correct)
                      style = 'border-[var(--accent-rose)]/60 bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]';
                    else style = 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] opacity-55';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(answered)}
                      onClick={() => handleOptionPick(opt.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${style}`}
                    >
                      <span>{opt.label}</span>
                      {answered && isTarget && <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-emerald)]" />}
                      {answered && isPicked && !answered.correct && (
                        <XCircle className="h-4 w-4 shrink-0 text-[var(--accent-rose)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {answered && (
              <div
                className={`animate-glass-pop rounded-[18px] border p-3.5 text-xs leading-relaxed ${
                  answered.correct
                    ? 'border-[var(--accent-emerald)]/40 bg-[var(--accent-emerald-soft)]'
                    : 'border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]'
                }`}
              >
                <p
                  className={`font-bold ${
                    answered.correct ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-rose)]'
                  }`}
                >
                  {answered.correct ? '¡Correcto!' : 'Incorrecto'}
                </p>
                <p className="mt-1 text-[var(--text-primary)]">{currentQ.explanation}</p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="mt-3 w-full rounded-full bg-[var(--accent)] py-2 text-xs font-semibold text-[var(--accent-ink)]"
                >
                  {currentIdx + 1 >= questions.length ? 'Ver resumen' : 'Siguiente pregunta'}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`cupertino-glass transition-spring absolute bottom-20 right-3.5 top-[78px] z-20 hidden w-[340px] overflow-hidden rounded-[22px] lg:block xl:w-[376px] ${
          desktopVisible
            ? 'translate-x-0 opacity-100'
            : 'pointer-events-none translate-x-[410px] opacity-0'
        }`}
      >
        {body}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end p-2.5 lg:hidden">
          <div
            className="animate-fade-soft fixed inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="animate-glass-pop cupertino-glass-strong relative z-10 h-full w-80 max-w-[90vw] overflow-hidden rounded-[24px]">
            {body}
          </div>
        </div>
      )}
    </>
  );
};
