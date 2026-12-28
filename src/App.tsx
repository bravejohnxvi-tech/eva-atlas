import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BONE_BY_ID } from './data/skeletal/bones';
import { CAMERA_PRESETS, GUIDED_TOUR } from './data/skeletal/quizAndTour';
import type { CameraPreset, DisplayMode } from './data/skeletal/types';
import { ProgressProvider } from './context/ProgressContext';
import { Header } from './components/Header';
import { AnatomyTreeSidebar } from './components/AnatomyTreeSidebar';
import { BoneInspector } from './components/BoneInspector';
import { QuizPanel } from './components/QuizPanel';
import { Viewport3D, type CutPlaneState, type HoverPayload } from './components/Viewport3D';
import { ViewportToolbar } from './components/ViewportToolbar';
import { AboutModal } from './components/AboutModal';

const AtlasShell: React.FC = () => {
  const [darkTheme, setDarkTheme] = useState(true);
  const [mode, setMode] = useState<'study' | 'quiz'>('study');
  const [selectedBoneId, setSelectedBoneId] = useState<string | null>(null);
  const [hoverPayload, setHoverPayload] = useState<HoverPayload | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());
  const [displayMode, setDisplayMode] = useState<DisplayMode>('normal');
  const [showArticulations, setShowArticulations] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [cutPlane, setCutPlane] = useState<CutPlaneState>({
    axis: 'none',
    position: 0,
    flipped: false,
  });
  const [breathingActive, setBreathingActive] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);

  const [tourIndex, setTourIndex] = useState<number | null>(null);

  const [quizHighlightBoneId, setQuizHighlightBoneId] = useState<string | null>(null);
  const [quizFlash, setQuizFlash] = useState<{ boneId: string; correct: boolean } | null>(null);
  const [lastClickedBoneId, setLastClickedBoneId] = useState<{ boneId: string; nonce: number } | null>(null);

  const [activeCameraGoal, setActiveCameraGoal] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    nonce: number;
  } | null>(null);
  const [focusBoneRequest, setFocusBoneRequest] = useState<{
    boneId: string;
    nonce: number;
  } | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const nonceRef = useRef(1);

  const nextNonce = () => {
    nonceRef.current += 1;
    return nonceRef.current;
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkTheme);
  }, [darkTheme]);

  const handleSelectPreset = useCallback((preset: CameraPreset) => {
    setActiveCameraGoal({
      position: preset.position,
      target: preset.target,
      nonce: nextNonce(),
    });
  }, []);

  const handleFocusBone = useCallback((boneId: string) => {
    setFocusBoneRequest({ boneId, nonce: nextNonce() });
  }, []);

  const handleSelectBoneFrom3D = useCallback(
    (boneId: string) => {
      if (mode === 'quiz') {
        setLastClickedBoneId({ boneId, nonce: nextNonce() });
        return;
      }
      setSelectedBoneId(boneId);
      setRightDrawerOpen(true);
    },
    [mode]
  );

  const handleSelectBoneFromUI = useCallback(
    (boneId: string) => {
      setSelectedBoneId(boneId);
      handleFocusBone(boneId);
      setRightDrawerOpen(true);
    },
    [handleFocusBone]
  );

  const handleToggleHideIds = useCallback((ids: string[], hide: boolean) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (hide) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, []);

  const handleToggleHideBone = useCallback((boneId: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(boneId)) next.delete(boneId);
      else next.add(boneId);
      return next;
    });
  }, []);

  const handleResetAll = useCallback(() => {
    setSelectedBoneId(null);
    setHiddenIds(new Set());
    setDisplayMode('normal');
    setShowArticulations(false);
    setExplodeAmount(0);
    setCutPlane({ axis: 'none', position: 0, flipped: false });
    setBreathingActive(false);
    setTourIndex(null);
    setQuizHighlightBoneId(null);
    handleSelectPreset(CAMERA_PRESETS[0]);
  }, [handleSelectPreset]);

  const handleTourChange = useCallback(
    (idx: number | null) => {
      setTourIndex(idx);
      if (idx === null) return;
      const stop = GUIDED_TOUR[idx];
      const preset = CAMERA_PRESETS.find((p) => p.id === stop.presetId);
      if (preset) handleSelectPreset(preset);
    },
    [handleSelectPreset]
  );

  const handleQuizFlash = useCallback((boneId: string, correct: boolean) => {
    setQuizFlash({ boneId, correct });
    setTimeout(() => setQuizFlash(null), 900);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        if (aboutOpen) setAboutOpen(false);
        else if (selectedBoneId) setSelectedBoneId(null);
      } else if (e.key.toLowerCase() === 'r' && !inInput && !e.metaKey && !e.ctrlKey) {
        handleResetAll();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aboutOpen, selectedBoneId, handleResetAll]);

  const tourHighlightIds = useMemo(() => {
    if (tourIndex === null || mode === 'quiz') return new Set<string>();
    return new Set(GUIDED_TOUR[tourIndex].highlightIds);
  }, [tourIndex, mode]);

  const hoveredBone =
    hoverPayload && mode !== 'quiz' ? BONE_BY_ID[hoverPayload.boneId] : null;

  const selectedBone = selectedBoneId ? BONE_BY_ID[selectedBoneId] : null;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Header
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          if (m === 'quiz') {
            setTourIndex(null);
            setSelectedBoneId(null);
            setRightDrawerOpen(true);
          } else {
            setQuizHighlightBoneId(null);
          }
        }}
        darkTheme={darkTheme}
        onToggleTheme={() => setDarkTheme((d) => !d)}
        onOpenAbout={() => setAboutOpen(true)}
        onSelectBone={handleSelectBoneFromUI}
        onToggleLeftDrawer={() => setLeftDrawerOpen((o) => !o)}
        onToggleRightDrawer={() => setRightDrawerOpen((o) => !o)}
        searchInputRef={searchInputRef}
      />

      <main className="flex min-h-0 flex-1 overflow-hidden">
        <AnatomyTreeSidebar
          selectedBoneId={selectedBoneId}
          hiddenIds={hiddenIds}
          onSelectBone={handleSelectBoneFromUI}
          onToggleHideIds={handleToggleHideIds}
          onRestoreAllVisibility={() => setHiddenIds(new Set())}
          mobileOpen={leftDrawerOpen}
          onCloseMobile={() => setLeftDrawerOpen(false)}
        />

        {/* Center 3D Viewport */}
        <section className="relative min-w-0 flex-1">
          <Viewport3D
            selectedBoneId={mode === 'study' ? selectedBoneId : null}
            hoveredBoneId={hoverPayload?.boneId ?? null}
            hiddenIds={hiddenIds}
            displayMode={displayMode}
            showArticulations={showArticulations}
            explodeAmount={explodeAmount}
            cutPlane={cutPlane}
            breathingActive={breathingActive}
            darkTheme={darkTheme}
            suppressHover={mode === 'quiz'}
            quizHighlightBoneId={mode === 'quiz' ? quizHighlightBoneId : null}
            quizFlash={quizFlash}
            tourHighlightIds={tourHighlightIds}
            activeCameraGoal={activeCameraGoal}
            focusBoneRequest={focusBoneRequest}
            activePreset={null}
            onSelectBone={handleSelectBoneFrom3D}
            onHoverBone={setHoverPayload}
          />

          {/* Subtle status chip top-center */}
          <div className="pointer-events-none absolute left-1/2 top-3.5 z-10 flex -translate-x-1/2 items-center gap-2">
            {mode === 'study' && selectedBone && (
              <button
                type="button"
                onClick={() => setRightDrawerOpen(true)}
                className="pointer-events-auto flex items-center gap-2 rounded-full border border-[var(--accent)]/40 bg-[var(--glass)] px-3.5 py-1 text-xs font-semibold text-[var(--text-primary)] shadow-lg backdrop-blur-md"
              >
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                <span>{selectedBone.spanishName}</span>
                <span className="font-serif-editorial hidden italic text-[var(--text-muted)] sm:inline">
                  {selectedBone.latinName}
                </span>
              </button>
            )}
            {breathingActive && (
              <span className="rounded-full border border-emerald-500/40 bg-[var(--glass)] px-3 py-1 text-[11px] font-semibold text-emerald-400 shadow backdrop-blur-md">
                Animación respiratoria activa
              </span>
            )}
          </div>

          <ViewportToolbar
            displayMode={displayMode}
            onChangeDisplayMode={setDisplayMode}
            showArticulations={showArticulations}
            onToggleArticulations={() => setShowArticulations((v) => !v)}
            explodeAmount={explodeAmount}
            onChangeExplode={setExplodeAmount}
            cutPlane={cutPlane}
            onChangeCutPlane={setCutPlane}
            breathingActive={breathingActive}
            onToggleBreathing={() => setBreathingActive((v) => !v)}
            onSelectPreset={handleSelectPreset}
            onResetAll={handleResetAll}
          />

          {/* Hover Tooltip (disabled in quiz mode) */}
          {hoveredBone && hoverPayload && (
            <div
              className="pointer-events-none fixed z-50 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 px-2.5 py-1.5 shadow-xl backdrop-blur-sm"
              style={{
                left: Math.min(window.innerWidth - 220, hoverPayload.x + 14),
                top: Math.max(12, hoverPayload.y - 42),
              }}
            >
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {hoveredBone.spanishName}
              </p>
              <p className="font-serif-editorial text-[10px] italic text-[var(--text-muted)]">
                {hoveredBone.latinName}
              </p>
            </div>
          )}
        </section>

        {/* Right Panel: Study Inspector or Quiz */}
        {mode === 'quiz' ? (
          <QuizPanel
            onFocusBone={handleFocusBone}
            onHighlightTarget={setQuizHighlightBoneId}
            onFlashBone={handleQuizFlash}
            lastClickedBoneId={lastClickedBoneId}
            onExitQuiz={() => {
              setMode('study');
              setQuizHighlightBoneId(null);
            }}
            mobileOpen={rightDrawerOpen}
            onCloseMobile={() => setRightDrawerOpen(false)}
          />
        ) : (
          <BoneInspector
            selectedBoneId={selectedBoneId}
            hiddenIds={hiddenIds}
            isIsolated={displayMode === 'isolate'}
            showArticulations={showArticulations}
            tourIndex={tourIndex}
            onStartTour={() => handleTourChange(0)}
            onChangeTourIndex={handleTourChange}
            onSelectBone={handleSelectBoneFromUI}
            onDeselect={() => setSelectedBoneId(null)}
            onFocusBone={handleFocusBone}
            onToggleIsolate={() =>
              setDisplayMode((m) => (m === 'isolate' ? 'normal' : 'isolate'))
            }
            onToggleArticulations={() => setShowArticulations((v) => !v)}
            onToggleHideBone={handleToggleHideBone}
            onStartQuizMode={() => {
              setMode('quiz');
              setSelectedBoneId(null);
              setTourIndex(null);
              setRightDrawerOpen(true);
            }}
            mobileOpen={rightDrawerOpen}
            onCloseMobile={() => setRightDrawerOpen(false)}
          />
        )}
      </main>

      <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
};

export const App: React.FC = () => (
  <ProgressProvider>
    <AtlasShell />
  </ProgressProvider>
);

export default App;
