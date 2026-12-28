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
  ChevronUp,
  ChevronDown,
  X,
} from 'lucide-react';
import type { AnatomyStructure, SystemDefinition } from '../data/anatomyTypes';
import type { QuizMode } from '../data/skeletal/types';
import { useProgress } from '../context/ProgressContext';

interface QuizPanelProps {
  system: SystemDefinition;
  onFocus: (id: string) => void;
  onHighlightTarget: (id: string | null) => void;
  onFlash: (id: string, correct: boolean) => void;
  lastClicked: { structureId: string; nonce: number } | null;
  onExitQuiz: () => void;
  desktopVisible: boolean;
  mobileOpen: boolean;
  sheetExpanded: boolean;
  onToggleSheetExpanded: () => void;
  onCloseMobile: () => void;
}

interface GeneratedQuestion {
  target: AnatomyStructure;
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
  system,
  onFocus,
  onHighlightTarget,
  onFlash,
  lastClicked,
  onExitQuiz,
  desktopVisible,
  mobileOpen,
  sheetExpanded,
  onToggleSheetExpanded,
  onCloseMobile,
}) => {
  const { missedBoneIdsSet, saveQuizAttempt, user } = useProgress();

  const [quizMode, setQuizMode] = useState<QuizMode>('opcion-multiple');
  const [scope, setScope] = useState<string>('todo');
  const [roundSize, setRoundSize] = useState<number>(6);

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

  // Reset quiz session when switching systems
  useEffect(() => {
    setSessionActive(false);
    setFinished(false);
    setAnswered(null);
    setScope('todo');
    onHighlightTarget(null);
  }, [system.id, onHighlightTarget]);

  const currentQ = questions[currentIdx] ?? null;

  const buildQuestions = useCallback((): GeneratedQuestion[] => {
    if (quizMode === 'clinico') {
      let pool = system.clinicalQuestions;
      if (scope !== 'todo' && scope !== 'errores') {
        const sub = pool.filter((q) => q.regionKey === scope);
        if (sub.length > 0) pool = sub;
      } else if (scope === 'errores' && missedBoneIdsSet.size > 0) {
        const sub = pool.filter((q) => missedBoneIdsSet.has(q.targetId));
        if (sub.length > 0) pool = sub;
      }
      const picked = shuffle(pool).slice(0, Math.min(roundSize, pool.length));
      return picked.map((q) => ({
        target: system.structureById[q.targetId],
        options: shuffle(q.options),
        vignette: q.vignette,
        questionText: q.question,
        explanation: q.explanation,
      }));
    }

    let pool =
      scope === 'errores' && missedBoneIdsSet.size > 0
        ? system.structures.filter((s) => missedBoneIdsSet.has(s.id))
        : scope === 'todo'
          ? system.structures
          : system.structures.filter((s) => s.regionKey === scope);

    if (pool.length < 4) pool = system.structures;
    const picked = shuffle(pool).slice(0, Math.min(roundSize, pool.length));

    return picked.map((target) => {
      const sameReg = system.structures.filter((s) => s.regionKey === target.regionKey && s.id !== target.id);
      const distractorPool = sameReg.length >= 3 ? sameReg : system.structures.filter((s) => s.id !== target.id);
      const distractors = shuffle(distractorPool).slice(0, 3);
      return {
        target,
        options: shuffle([target, ...distractors]).map((s) => ({ id: s.id, label: s.spanishName })),
        questionText:
          quizMode === 'identificar-3d'
            ? 'Encuentra y toca en el modelo 3D:'
            : `¿Qué estructura de ${system.shortName.toLowerCase()} está resaltada?`,
        explanation: `${target.spanishName} (${target.latinName}). ${target.clinicalPearl}`,
      };
    });
  }, [quizMode, scope, roundSize, missedBoneIdsSet, system]);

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
      onHighlightTarget(currentQ.target.id);
      onFocus(currentQ.target.id);
    } else if (quizMode === 'identificar-3d') {
      onHighlightTarget(null);
    } else if (quizMode === 'clinico') {
      if (answered) {
        onHighlightTarget(currentQ.target.id);
        onFocus(currentQ.target.id);
      } else {
        onHighlightTarget(null);
      }
    }
  }, [sessionActive, finished, currentQ, quizMode, answered, onHighlightTarget, onFocus]);

  useEffect(() => {
    if (!sessionActive || finished || answered || quizMode !== 'identificar-3d' || !currentQ || !lastClicked) return;
    if (lastClicked.nonce === lastHandledNonceRef.current) return;
    lastHandledNonceRef.current = lastClicked.nonce;

    const pickedId = lastClicked.structureId;
    const isCorrect =
      pickedId === currentQ.target.id ||
      (currentQ.target.pairId !== undefined && pickedId === currentQ.target.pairId);

    setAnswered({ correct: isCorrect, pickedId });
    onFlash(pickedId, isCorrect);
    onHighlightTarget(currentQ.target.id);

    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
      setMissedIds((prev) => [...prev, currentQ.target.id]);
    }
  }, [lastClicked, sessionActive, finished, answered, quizMode, currentQ, onFlash, onHighlightTarget]);

  const handleOptionPick = (optionId: string) => {
    if (!currentQ || answered) return;
    const isCorrect = optionId === currentQ.target.id;
    setAnswered({ correct: isCorrect, pickedId: optionId });
    onFlash(currentQ.target.id, isCorrect);
    if (quizMode === 'clinico') {
      onHighlightTarget(currentQ.target.id);
      onFocus(currentQ.target.id);
    }
    if (isCorrect) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
      setMissedIds((prev) => [...prev, currentQ.target.id]);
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
        region: system.id === 'esqueletico' ? scope : system.id,
        score,
        total: questions.length,
        missedBoneIds: missedIds,
      });
      if (ok) setSavedOk(true);
    } finally {
      setSaving(false);
    }
  };

  const missedInSystemCount = system.structures.filter((s) => missedBoneIdsSet.has(s.id)).length;

  const content = (
    <div className="custom-scroll flex-1 overflow-y-auto p-4">
      {!sessionActive ? (
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Modalidad · {system.shortName}
            </label>
            <div className="mt-2 space-y-2">
              {(
                [
                  { id: 'opcion-multiple', label: 'Identifica la pieza', desc: 'Resaltamos la estructura y eliges su nombre.', icon: ListChecks },
                  { id: 'identificar-3d', label: 'Encuentra en 3D', desc: 'Toca directamente la pieza pedida en el modelo.', icon: MousePointerClick },
                  { id: 'clinico', label: `Casos clínicos (${system.clinicalQuestions.length})`, desc: 'Viñetas reales orientadas a examen.', icon: Stethoscope },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = quizMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setQuizMode(item.id)}
                    className={`flex w-full items-start gap-3 rounded-[18px] border p-3 text-left transition ${
                      active ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`} />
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
            <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Región</label>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value="todo">Todo {system.shortName}</option>
              {system.regionOrder.map((r) => (
                <option key={r.key} value={r.key}>{r.label}</option>
              ))}
              {missedInSystemCount > 0 && <option value="errores">Repaso de errores ({missedInSystemCount})</option>}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">Preguntas por ronda</label>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
              {[5, 6, 10].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRoundSize(n)}
                  className={`rounded-full py-1.5 text-xs font-semibold ${
                    roundSize === n ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm' : 'text-[var(--text-secondary)]'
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
            className="w-full rounded-full bg-[var(--accent)] py-2.5 text-xs font-semibold text-[var(--accent-ink)] shadow-md"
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
            <h3 className="font-display text-[28px] leading-tight text-[var(--text-primary)]">¡Ronda completada!</h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--accent-emerald)]">{score} de {questions.length}</strong> ({Math.round((score / Math.max(1, questions.length)) * 100)}%)
            </p>
          </div>

          {missedIds.length > 0 && (
            <div className="cupertino-card rounded-[18px] p-3 text-left">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-rose)]">Para repasar ({missedIds.length})</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Array.from(new Set(missedIds)).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onFocus(id)}
                    className="rounded-full bg-[var(--accent-rose-soft)] px-2.5 py-1 text-[10px] font-medium text-[var(--accent-rose)]"
                  >
                    {system.structureById[id]?.spanishName ?? id}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={saving || savedOk}
            onClick={() => void handleSaveResult()}
            className={`flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold ${
              savedOk ? 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]' : 'bg-[var(--accent)] text-[var(--accent-ink)]'
            }`}
          >
            {savedOk ? <CheckCircle2 className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            <span>{savedOk ? 'Resultado guardado' : saving ? 'Guardando…' : user ? 'Guardar resultado' : 'Iniciar sesión y guardar'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={startSession} className="cupertino-card flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium">
              <RotateCcw className="h-3.5 w-3.5" />
              Otra ronda
            </button>
            <button type="button" onClick={() => { setSessionActive(false); setFinished(false); onHighlightTarget(null); }} className="cupertino-card rounded-full py-2 text-xs font-medium">
              Cambiar modo
            </button>
          </div>
        </div>
      ) : currentQ ? (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono-code font-semibold text-[var(--text-secondary)]">
              {currentIdx + 1}/{questions.length}
            </span>
            <div className="flex items-center gap-3">
              {streak > 1 && (
                <span className="flex items-center gap-0.5 font-mono-code text-[11px] font-bold text-[var(--accent-gold)]">
                  <Flame className="h-3.5 w-3.5" />{streak}
                </span>
              )}
              <span className="font-mono-code font-bold text-[var(--accent-emerald)]">{score} pts</span>
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-300" style={{ width: `${((currentIdx + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
          </div>

          {currentQ.vignette && (
            <div className="cupertino-card rounded-[18px] p-3 text-xs leading-relaxed text-[var(--text-primary)]">{currentQ.vignette}</div>
          )}

          <div>
            <p className="text-xs font-semibold text-[var(--text-secondary)]">{currentQ.questionText}</p>
            {quizMode === 'identificar-3d' && (
              <div className="mt-2 rounded-[18px] border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3 text-center">
                <p className="font-display text-[24px] leading-tight text-[var(--text-primary)]">{currentQ.target.spanishName}</p>
                <p className="font-serif-editorial text-xs italic text-[var(--accent)]">{currentQ.target.latinName}</p>
              </div>
            )}
          </div>

          {quizMode !== 'identificar-3d' && (
            <div className="space-y-1.5">
              {currentQ.options.map((opt) => {
                const isPicked = answered?.pickedId === opt.id;
                const isTarget = opt.id === currentQ.target.id;
                let style = 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]/50';
                if (answered) {
                  if (isTarget) style = 'border-[var(--accent-emerald)]/60 bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]';
                  else if (isPicked && !answered.correct) style = 'border-[var(--accent-rose)]/60 bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]';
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
                    {answered && isPicked && !answered.correct && <XCircle className="h-4 w-4 shrink-0 text-[var(--accent-rose)]" />}
                  </button>
                );
              })}
            </div>
          )}

          {answered && (
            <div className={`animate-glass-pop rounded-[18px] border p-3 text-xs leading-relaxed ${
              answered.correct ? 'border-[var(--accent-emerald)]/40 bg-[var(--accent-emerald-soft)]' : 'border-[var(--accent-rose)]/40 bg-[var(--accent-rose-soft)]'
            }`}>
              <p className={`font-bold ${answered.correct ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-rose)]'}`}>
                {answered.correct ? '¡Correcto!' : 'Incorrecto'}
              </p>
              <p className="mt-1 text-[var(--text-primary)]">{currentQ.explanation}</p>
              <button type="button" onClick={handleNext} className="mt-3 w-full rounded-full bg-[var(--accent)] py-2 text-xs font-semibold text-[var(--accent-ink)]">
                {currentIdx + 1 >= questions.length ? 'Ver resumen' : 'Siguiente pregunta'}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );

  const headerBar = (
    <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
      <div>
        <h2 className="font-display text-[20px] leading-none text-[var(--text-primary)]">Autoevaluación 3D</h2>
        <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--accent)]">{system.shortName}</p>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleSheetExpanded}
          className="rounded-full bg-[var(--bg-subtle)] p-1.5 text-[var(--text-secondary)] md:hidden"
          aria-label="Cambiar altura del panel"
        >
          {sheetExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => { onHighlightTarget(null); onExitQuiz(); onCloseMobile(); }}
          className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          aria-label="Salir del quiz"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`cupertino-glass transition-spring absolute bottom-20 right-3.5 top-[76px] z-20 hidden w-[316px] overflow-hidden rounded-[22px] lg:block xl:w-[376px] ${
          desktopVisible ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-[410px] opacity-0'
        }`}
      >
        <div className="flex h-full flex-col">{headerBar}{content}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 hidden justify-end p-3 md:flex lg:hidden">
          <div className="animate-fade-soft fixed inset-0 bg-black/25 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <div className="animate-glass-pop cupertino-glass-strong relative z-10 flex h-full w-[340px] flex-col overflow-hidden rounded-[24px]">
            {headerBar}{content}
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="pb-safe fixed inset-x-2 bottom-2 z-40 flex flex-col md:hidden">
          <div className={`cupertino-glass-strong transition-spring flex flex-col overflow-hidden rounded-[26px] ${sheetExpanded ? 'h-[78dvh]' : 'h-[42dvh]'}`}>
            {headerBar}{content}
          </div>
        </div>
      )}
    </>
  );
};
