import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minimize2, PanelLeft } from 'lucide-react';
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
  const [darkTheme, setDarkTheme] = useState(false); // Atelier Marfil default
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
  const [immersiveMode, setImmersiveMode] = useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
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
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', darkTheme ? '#12100e' : '#f2ede4');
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
      if (!immersiveMode) {
        setRightDrawerOpen(true);
      }
    },
    [mode, immersiveMode]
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
        setImmersiveMode(false);
        setTimeout(() => searchInputRef.current?.focus(), 60);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setImmersiveMode(false);
        setTimeout(() => searchInputRef.current?.focus(), 60);
      } else if (e.key === 'Escape') {
        if (aboutOpen) setAboutOpen(false);
        else if (immersiveMode) setImmersiveMode(false);
        else if (selectedBoneId) setSelectedBoneId(null);
      } else if (e.key.toLowerCase() === 'r' && !inInput && !e.metaKey && !e.ctrlKey) {
        handleResetAll();
      } else if (e.key.toLowerCase() === 'i' && !inInput && !e.metaKey && !e.ctrlKey) {
        setImmersiveMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aboutOpen, immersiveMode, selectedBoneId, handleResetAll]);

  const tourHighlightIds = useMemo(() => {
    if (tourIndex === null || mode === 'quiz') return new Set<string>();
    return new Set(GUIDED_TOUR[tourIndex].highlightIds);
  }, [tourIndex, mode]);

  const hoveredBone =
    hoverPayload && mode !== 'quiz' ? BONE_BY_ID[hoverPayload.boneId] : null;

  const selectedBone = selectedBoneId ? BONE_BY_ID[selectedBoneId] : null;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Full-bleed 3D spatial canvas behind all floating glass islands */}
      <div className="absolute inset-0 h-full w-full">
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
      </div>

      {/* Floating top navigation bar */}
      <Header
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          if (m === 'quiz') {
            setTourIndex(null);
            setSelectedBoneId(null);
            setImmersiveMode(false);
            setRightDrawerOpen(true);
          } else {
            setQuizHighlightBoneId(null);
          }
        }}
        darkTheme={darkTheme}
        onToggleTheme={() => setDarkTheme((d) => !d)}
        onOpenAbout={() => setAboutOpen(true)}
        onSelectBone={handleSelectBoneFromUI}
        leftPanelOpen={leftPanelOpen}
        onToggleLeftPanel={() => setLeftPanelOpen((o) => !o)}
        onToggleLeftDrawer={() => setLeftDrawerOpen((o) => !o)}
        onToggleRightDrawer={() => setRightDrawerOpen((o) => !o)}
        immersiveMode={immersiveMode}
        onToggleImmersive={() => setImmersiveMode((v) => !v)}
        searchInputRef={searchInputRef}
      />

      {/* Minimal pill to exit immersive mode */}
      {immersiveMode && (
        <button
          type="button"
          onClick={() => setImmersiveMode(false)}
          className="animate-glass-pop cupertino-glass fixed right-4 top-4 z-40 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
        >
          <Minimize2 className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Salir de modo inmersivo</span>
          <kbd className="font-mono-code rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
            I
          </kbd>
        </button>
      )}

      {/* Subtle left edge chip to reopen index when collapsed on desktop */}
      {!leftPanelOpen && !immersiveMode && (
        <button
          type="button"
          onClick={() => setLeftPanelOpen(true)}
          className="animate-glass-pop cupertino-glass fixed left-3.5 top-[78px] z-20 hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent)] lg:flex"
          title="Mostrar índice anatómico"
        >
          <PanelLeft className="h-3.5 w-3.5" />
          <span>Índice</span>
        </button>
      )}

      {/* Subtle top-center selected bone / status chip */}
      <div
        className={`pointer-events-none fixed left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 transition-all duration-300 ${
          immersiveMode ? 'top-4' : 'top-[78px]'
        }`}
      >
        {mode === 'study' && selectedBone && (
          <button
            type="button"
            onClick={() => {
              if (immersiveMode) setImmersiveMode(false);
              setRightDrawerOpen(true);
            }}
            className="animate-glass-pop cupertino-glass pointer-events-auto flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            <span className="font-display text-[17px] leading-none">{selectedBone.spanishName}</span>
            <span className="font-serif-editorial hidden text-[11px] italic text-[var(--text-muted)] sm:inline">
              {selectedBone.latinName}
            </span>
          </button>
        )}
        {breathingActive && (
          <span className="animate-glass-pop cupertino-glass rounded-full border-[var(--accent-emerald)]/35 px-3 py-1 text-[11px] font-semibold text-[var(--accent-emerald)]">
            Respiración costal activa
          </span>
        )}
      </div>

      {/* Floating left anatomy tree island */}
      <AnatomyTreeSidebar
        selectedBoneId={selectedBoneId}
        hiddenIds={hiddenIds}
        onSelectBone={handleSelectBoneFromUI}
        onToggleHideIds={handleToggleHideIds}
        onRestoreAllVisibility={() => setHiddenIds(new Set())}
        desktopVisible={leftPanelOpen && !immersiveMode}
        mobileOpen={leftDrawerOpen}
        onCloseMobile={() => setLeftDrawerOpen(false)}
      />

      {/* Floating right inspector / quiz island */}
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
          desktopVisible={!immersiveMode}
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
          desktopVisible={!immersiveMode}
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
            setImmersiveMode(false);
            setRightDrawerOpen(true);
          }}
          mobileOpen={rightDrawerOpen}
          onCloseMobile={() => setRightDrawerOpen(false)}
        />
      )}

      {/* Floating bottom capsule dock */}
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

      {/* Hover glass tooltip (disabled in quiz mode) */}
      {hoveredBone && hoverPayload && (
        <div
          className="cupertino-glass-strong pointer-events-none fixed z-50 rounded-xl px-3 py-1.5"
          style={{
            left: Math.min(window.innerWidth - 230, hoverPayload.x + 14),
            top: Math.max(12, hoverPayload.y - 44),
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
