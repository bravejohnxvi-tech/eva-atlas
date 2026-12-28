import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minimize2, PanelLeft, X } from 'lucide-react';
import { SYSTEM_REGISTRY, type SystemId } from './data/systems';
import type { SystemCameraPreset } from './data/anatomyTypes';
import type { DisplayMode } from './data/skeletal/types';
import { ProgressProvider } from './context/ProgressContext';
import { HomeMenu } from './components/HomeMenu';
import { Header } from './components/Header';
import { AnatomyTreeSidebar } from './components/AnatomyTreeSidebar';
import { BoneInspector } from './components/BoneInspector';
import { QuizPanel } from './components/QuizPanel';
import { Viewport3D, type CutPlaneState, type HoverPayload } from './components/Viewport3D';
import { ViewportToolbar } from './components/ViewportToolbar';
import { AboutModal } from './components/AboutModal';

const SPEEDS = [0.5, 1, 1.5] as const;

const AtlasShell: React.FC = () => {
  const [darkTheme, setDarkTheme] = useState(false); // Atelier Marfil default
  const [view, setView] = useState<'home' | 'viewer'>('home');
  const [activeSystemId, setActiveSystemId] = useState<SystemId>('esqueletico');
  const activeSystem = SYSTEM_REGISTRY[activeSystemId];

  const [mode, setMode] = useState<'study' | 'quiz'>('study');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverPayload, setHoverPayload] = useState<HoverPayload | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());
  const [displayMode, setDisplayMode] = useState<DisplayMode>('normal');
  const [showRelated, setShowRelated] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [cutPlane, setCutPlane] = useState<CutPlaneState>({ axis: 'none', position: 0, flipped: false });
  const [animationActive, setAnimationActive] = useState(false);
  const [animationSpeedIdx, setAnimationSpeedIdx] = useState(1); // default 1x
  const [animationPhase, setAnimationPhase] = useState<string | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [immersiveMode, setImmersiveMode] = useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const [tourIndex, setTourIndex] = useState<number | null>(null);

  const [quizHighlightId, setQuizHighlightId] = useState<string | null>(null);
  const [quizFlash, setQuizFlash] = useState<{ structureId: string; correct: boolean } | null>(null);
  const [lastClicked, setLastClicked] = useState<{ structureId: string; nonce: number } | null>(null);

  const [activeCameraGoal, setActiveCameraGoal] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    nonce: number;
  } | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ structureId: string; nonce: number } | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const pendingJumpRef = useRef<string | null>(null);
  const nonceRef = useRef(1);

  const animationSpeed = SPEEDS[animationSpeedIdx];

  const nextNonce = () => {
    nonceRef.current += 1;
    return nonceRef.current;
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkTheme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', darkTheme ? '#12100e' : '#f2ede4');
  }, [darkTheme]);

  // Apply pending selection after jumping across systems (including from HomeMenu search)
  useEffect(() => {
    if (view === 'viewer' && pendingJumpRef.current && activeSystem.structureById[pendingJumpRef.current]) {
      const target = pendingJumpRef.current;
      pendingJumpRef.current = null;
      setSelectedId(target);
      setRightDrawerOpen(true);
      setSheetExpanded(false);
      setTimeout(() => {
        setFocusRequest({ structureId: target, nonce: nextNonce() });
      }, 650);
    }
  }, [activeSystem, view]);

  const resetViewState = useCallback((targetSystem = activeSystem) => {
    setSelectedId(null);
    setHiddenIds(new Set());
    setDisplayMode('normal');
    setShowRelated(false);
    setExplodeAmount(0);
    setCutPlane({ axis: 'none', position: 0, flipped: false });
    setAnimationActive(false);
    setAnimationPhase(null);
    setTourIndex(null);
    setQuizHighlightId(null);
    setHoverPayload(null);
    setSheetExpanded(false);
    const preset = targetSystem.cameraPresets[0];
    if (preset) {
      setActiveCameraGoal({ position: preset.position, target: preset.target, nonce: nextNonce() });
    }
  }, [activeSystem]);

  const handleChangeSystem = useCallback((nextId: SystemId) => {
    if (nextId === activeSystemId) return;
    const nextSys = SYSTEM_REGISTRY[nextId];
    setActiveSystemId(nextId);
    setMode('study');
    setRightDrawerOpen(false);
    setLeftDrawerOpen(false);
    resetViewState(nextSys);
  }, [activeSystemId, resetViewState]);

  const handleEnterSystemFromHome = useCallback((systemId: SystemId, nextMode: 'study' | 'quiz' = 'study') => {
    setImmersiveMode(false);
    if (systemId !== activeSystemId) {
      const nextSys = SYSTEM_REGISTRY[systemId];
      setActiveSystemId(systemId);
      resetViewState(nextSys);
    }
    setMode(nextMode);
    setLeftDrawerOpen(false);
    setRightDrawerOpen(nextMode === 'quiz');
    setSheetExpanded(false);
    setView('viewer');
  }, [activeSystemId, resetViewState]);

  const handleJumpToStructure = useCallback((systemId: SystemId, structureId: string) => {
    setMode('study');
    setImmersiveMode(false);
    if (systemId !== activeSystemId || view === 'home') {
      pendingJumpRef.current = structureId;
      if (systemId !== activeSystemId) {
        const nextSys = SYSTEM_REGISTRY[systemId];
        setActiveSystemId(systemId);
        resetViewState(nextSys);
      }
      setView('viewer');
      return;
    }
    setSelectedId(structureId);
    setFocusRequest({ structureId, nonce: nextNonce() });
    setRightDrawerOpen(true);
    setSheetExpanded(false);
  }, [activeSystemId, view, resetViewState]);

  const handleSelectPreset = useCallback((preset: SystemCameraPreset) => {
    setActiveCameraGoal({ position: preset.position, target: preset.target, nonce: nextNonce() });
  }, []);

  const handleFocus = useCallback((structureId: string) => {
    setFocusRequest({ structureId, nonce: nextNonce() });
  }, []);

  const handleSelectFrom3D = useCallback((structureId: string) => {
    if (mode === 'quiz') {
      setLastClicked({ structureId, nonce: nextNonce() });
      return;
    }
    setSelectedId(structureId);
    if (!immersiveMode) {
      setRightDrawerOpen(true);
      setSheetExpanded(false);
    }
  }, [mode, immersiveMode]);

  const handleSelectFromUI = useCallback((structureId: string) => {
    setSelectedId(structureId);
    handleFocus(structureId);
    setRightDrawerOpen(true);
    setSheetExpanded(false);
  }, [handleFocus]);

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

  const handleToggleHide = useCallback((id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleTourChange = useCallback((idx: number | null) => {
    setTourIndex(idx);
    if (idx === null) return;
    const stop = activeSystem.guidedTour[idx];
    if (!stop) return;
    const preset = activeSystem.cameraPresets.find((p) => p.id === stop.presetId);
    if (preset) handleSelectPreset(preset);
  }, [activeSystem, handleSelectPreset]);

  const handleQuizFlash = useCallback((structureId: string, correct: boolean) => {
    setQuizFlash({ structureId, correct });
    setTimeout(() => setQuizFlash(null), 900);
  }, []);

  const handleCycleSpeed = useCallback(() => {
    setAnimationSpeedIdx((i) => (i + 1) % SPEEDS.length);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (view === 'home') {
        if (e.key === 'Escape' && aboutOpen) setAboutOpen(false);
        return;
      }
      if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && !inInput) {
        e.preventDefault();
        setImmersiveMode(false);
        setTimeout(() => searchInputRef.current?.focus(), 60);
      } else if (e.key === 'Escape') {
        if (aboutOpen) setAboutOpen(false);
        else if (immersiveMode) setImmersiveMode(false);
        else if (selectedId) setSelectedId(null);
      } else if (e.key.toLowerCase() === 'r' && !inInput && !e.metaKey && !e.ctrlKey) {
        resetViewState(activeSystem);
      } else if (e.key.toLowerCase() === 'i' && !inInput && !e.metaKey && !e.ctrlKey) {
        setImmersiveMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, aboutOpen, immersiveMode, selectedId, activeSystem, resetViewState]);

  const tourHighlightIds = useMemo(() => {
    if (tourIndex === null || mode === 'quiz' || !activeSystem.guidedTour[tourIndex]) {
      return new Set<string>();
    }
    return new Set(activeSystem.guidedTour[tourIndex].highlightIds);
  }, [tourIndex, mode, activeSystem]);

  const hoveredItem = hoverPayload && mode !== 'quiz' ? activeSystem.structureById[hoverPayload.structureId] : null;
  const selectedItem = selectedId ? activeSystem.structureById[selectedId] : null;

  if (view === 'home') {
    return (
      <>
        <HomeMenu
          activeSystem={activeSystem}
          darkTheme={darkTheme}
          onToggleTheme={() => setDarkTheme((d) => !d)}
          onOpenAbout={() => setAboutOpen(true)}
          onEnterSystem={handleEnterSystemFromHome}
          onJumpToStructure={handleJumpToStructure}
        />
        <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
      </>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Full-bleed 3D canvas */}
      <div className="absolute inset-0 h-full w-full">
        <Viewport3D
          system={activeSystem}
          selectedId={mode === 'study' ? selectedId : null}
          hoveredId={hoverPayload?.structureId ?? null}
          hiddenIds={hiddenIds}
          displayMode={displayMode}
          showRelated={showRelated}
          explodeAmount={explodeAmount}
          cutPlane={cutPlane}
          animationActive={animationActive}
          animationSpeed={animationSpeed}
          darkTheme={darkTheme}
          suppressHover={mode === 'quiz'}
          quizHighlightId={mode === 'quiz' ? quizHighlightId : null}
          quizFlash={quizFlash}
          tourHighlightIds={tourHighlightIds}
          activeCameraGoal={activeCameraGoal}
          focusRequest={focusRequest}
          onSelect={handleSelectFrom3D}
          onHover={setHoverPayload}
          onAnimationPhase={setAnimationPhase}
        />
      </div>

      {/* Floating Header */}
      <Header
        activeSystem={activeSystem}
        onChangeSystem={handleChangeSystem}
        onOpenHome={() => setView('home')}
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          if (m === 'quiz') {
            setTourIndex(null);
            setSelectedId(null);
            setImmersiveMode(false);
            setRightDrawerOpen(true);
            setSheetExpanded(false);
          } else {
            setQuizHighlightId(null);
          }
        }}
        darkTheme={darkTheme}
        onToggleTheme={() => setDarkTheme((d) => !d)}
        onOpenAbout={() => setAboutOpen(true)}
        onJumpToStructure={handleJumpToStructure}
        leftPanelOpen={leftPanelOpen}
        onToggleLeftPanel={() => setLeftPanelOpen((o) => !o)}
        onToggleLeftDrawer={() => setLeftDrawerOpen((o) => !o)}
        onToggleRightDrawer={() => {
          setRightDrawerOpen((o) => !o);
          setSheetExpanded(false);
        }}
        immersiveMode={immersiveMode}
        onToggleImmersive={() => setImmersiveMode((v) => !v)}
        searchInputRef={searchInputRef}
      />

      {/* Exit immersive chip */}
      {immersiveMode && (
        <button
          type="button"
          onClick={() => setImmersiveMode(false)}
          className="animate-glass-pop cupertino-glass fixed right-3.5 top-3.5 z-40 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
        >
          <Minimize2 className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Salir inmersivo</span>
        </button>
      )}

      {/* Reopen left index tab when collapsed */}
      {!leftPanelOpen && !immersiveMode && (
        <button
          type="button"
          onClick={() => setLeftPanelOpen(true)}
          className="animate-glass-pop cupertino-glass fixed left-3.5 top-[76px] z-20 hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] lg:flex"
        >
          <PanelLeft className="h-3.5 w-3.5" />
          <span>Índice</span>
        </button>
      )}

      {/* Top-center status chips (selected structure + live Animation Phase HUD!) */}
      <div
        className={`pointer-events-none fixed left-1/2 z-20 flex max-w-[calc(100vw-20px)] -translate-x-1/2 flex-col items-center gap-1.5 transition-all duration-300 sm:flex-row ${
          immersiveMode ? 'top-3.5' : 'top-[68px] sm:top-[76px]'
        }`}
      >
        {mode === 'study' && selectedItem && (
          <button
            type="button"
            onClick={() => {
              if (immersiveMode) setImmersiveMode(false);
              setRightDrawerOpen(true);
            }}
            className="animate-glass-pop cupertino-glass pointer-events-auto flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
          >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: selectedItem.regionColor }} />
            <span className="font-display truncate text-[16px] leading-none">{selectedItem.spanishName}</span>
            <span className="font-serif-editorial hidden truncate text-[11px] italic text-[var(--text-muted)] sm:inline">
              {selectedItem.latinName}
            </span>
          </button>
        )}
        {animationActive && activeSystem.animation && (
          <div className="animate-glass-pop cupertino-glass-strong pointer-events-auto flex max-w-full items-center gap-1.5 rounded-full border-[var(--accent-emerald)]/35 py-1 pl-3 pr-1.5 text-[10.5px] font-semibold text-[var(--accent-emerald)]">
            <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[var(--accent-emerald)]" />
            <span className="truncate">{animationPhase || activeSystem.animation.activeLabel}</span>
            {activeSystem.animation.id !== 'reveal-brain' && (
              <button
                type="button"
                onClick={handleCycleSpeed}
                className="font-mono-code shrink-0 rounded-full bg-[var(--accent-emerald-soft)] px-2 py-0.5 text-[10px] text-[var(--accent-emerald)] transition hover:brightness-95"
                title="Cambiar velocidad de animación"
              >
                {animationSpeed}×
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setAnimationActive(false);
                setAnimationPhase(null);
              }}
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Detener animación"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Left Anatomy Tree */}
      <AnatomyTreeSidebar
        system={activeSystem}
        selectedId={selectedId}
        hiddenIds={hiddenIds}
        onSelect={handleSelectFromUI}
        onToggleHideIds={handleToggleHideIds}
        onRestoreAllVisibility={() => setHiddenIds(new Set())}
        desktopVisible={leftPanelOpen && !immersiveMode}
        mobileOpen={leftDrawerOpen}
        onCloseMobile={() => setLeftDrawerOpen(false)}
      />

      {/* Right Inspector / Quiz Panel (Bottom Sheet on phones!) */}
      {mode === 'quiz' ? (
        <QuizPanel
          system={activeSystem}
          onFocus={handleFocus}
          onHighlightTarget={setQuizHighlightId}
          onFlash={handleQuizFlash}
          lastClicked={lastClicked}
          onExitQuiz={() => {
            setMode('study');
            setQuizHighlightId(null);
            setRightDrawerOpen(false);
          }}
          desktopVisible={!immersiveMode}
          mobileOpen={rightDrawerOpen}
          sheetExpanded={sheetExpanded}
          onToggleSheetExpanded={() => setSheetExpanded((v) => !v)}
          onCloseMobile={() => setRightDrawerOpen(false)}
        />
      ) : (
        <BoneInspector
          system={activeSystem}
          selectedId={selectedId}
          hiddenIds={hiddenIds}
          isIsolated={displayMode === 'isolate'}
          showRelated={showRelated}
          tourIndex={tourIndex}
          desktopVisible={!immersiveMode}
          onStartTour={() => handleTourChange(0)}
          onChangeTourIndex={handleTourChange}
          onSelect={handleSelectFromUI}
          onDeselect={() => {
            setSelectedId(null);
            setRightDrawerOpen(false);
          }}
          onFocus={handleFocus}
          onToggleIsolate={() => setDisplayMode((m) => (m === 'isolate' ? 'normal' : 'isolate'))}
          onToggleRelated={() => setShowRelated((v) => !v)}
          onToggleHide={handleToggleHide}
          onStartQuizMode={() => {
            setMode('quiz');
            setSelectedId(null);
            setTourIndex(null);
            setImmersiveMode(false);
            setRightDrawerOpen(true);
            setSheetExpanded(false);
          }}
          mobileOpen={rightDrawerOpen}
          sheetExpanded={sheetExpanded}
          onToggleSheetExpanded={() => setSheetExpanded((v) => !v)}
          onCloseMobile={() => setRightDrawerOpen(false)}
        />
      )}

      {/* Floating Bottom Toolbar (hidden on phones when Bottom Sheet is visible) */}
      <ViewportToolbar
        system={activeSystem}
        displayMode={displayMode}
        onChangeDisplayMode={setDisplayMode}
        showRelated={showRelated}
        onToggleRelated={() => setShowRelated((v) => !v)}
        explodeAmount={explodeAmount}
        onChangeExplode={setExplodeAmount}
        cutPlane={cutPlane}
        onChangeCutPlane={setCutPlane}
        animationActive={animationActive}
        animationSpeed={animationSpeed}
        onToggleAnimation={() => setAnimationActive((v) => !v)}
        onCycleAnimationSpeed={handleCycleSpeed}
        onSelectPreset={handleSelectPreset}
        onResetAll={() => resetViewState(activeSystem)}
        hiddenOnMobile={rightDrawerOpen}
      />

      {/* Desktop Hover Tooltip */}
      {hoveredItem && hoverPayload && (
        <div
          className="cupertino-glass-strong pointer-events-none fixed z-50 hidden rounded-xl px-3 py-1.5 md:block"
          style={{
            left: Math.min(window.innerWidth - 240, hoverPayload.x + 14),
            top: Math.max(12, hoverPayload.y - 44),
          }}
        >
          <p className="text-xs font-semibold text-[var(--text-primary)]">{hoveredItem.spanishName}</p>
          <p className="font-serif-editorial text-[10px] italic text-[var(--text-muted)]">{hoveredItem.latinName}</p>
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
