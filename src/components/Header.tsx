import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  BookOpen,
  GraduationCap,
  Sun,
  Moon,
  Info,
  ChevronDown,
  LogIn,
  LogOut,
  PanelLeft,
  PanelRight,
  ExternalLink,
  CheckCircle2,
  Maximize2,
  LayoutGrid,
  MoreHorizontal,
  X,
} from 'lucide-react';
import {
  MACRO_SYSTEM_LIST,
  SYSTEM_LIST,
  SYSTEM_REGISTRY,
  TOTAL_STRUCTURE_COUNT,
  getMacroSystemFor,
  searchAllStructures,
  type SystemDefinition,
  type SystemId,
} from '../data/systems';
import { normalizeText, searchStructures } from '../data/anatomyTypes';
import { useProgress } from '../context/ProgressContext';

interface HeaderProps {
  activeSystem: SystemDefinition;
  onChangeSystem: (systemId: SystemId) => void;
  onOpenHome: () => void;
  mode: 'study' | 'quiz';
  onModeChange: (mode: 'study' | 'quiz') => void;
  darkTheme: boolean;
  onToggleTheme: () => void;
  onOpenAbout: () => void;
  onJumpToStructure: (systemId: SystemId, structureId: string) => void;
  leftPanelOpen: boolean;
  onToggleLeftPanel: () => void;
  onToggleLeftDrawer: () => void;
  onToggleRightDrawer: () => void;
  immersiveMode: boolean;
  onToggleImmersive: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const EvaMonogram: React.FC = () => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 shrink-0" aria-hidden="true">
    <rect x="1" y="1" width="34" height="34" rx="11" fill="var(--accent-soft)" stroke="var(--accent)" strokeOpacity="0.38" strokeWidth="1" />
    <path d="M9.5 23.5C11.8 14.8 18.2 9.5 26.5 11.2" stroke="var(--accent-gold)" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.85" />
    <circle cx="25.6" cy="11.5" r="2" fill="var(--accent)" />
    <text x="17.2" y="24.2" textAnchor="middle" fill="var(--accent)" fontFamily="'Instrument Serif', 'Source Serif 4', Georgia, serif" fontSize="20" fontWeight="400">E</text>
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  activeSystem,
  onChangeSystem,
  onOpenHome,
  mode,
  onModeChange,
  darkTheme,
  onToggleTheme,
  onOpenAbout,
  onJumpToStructure,
  leftPanelOpen,
  onToggleLeftPanel,
  onToggleLeftDrawer,
  onToggleRightDrawer,
  immersiveMode,
  onToggleImmersive,
  searchInputRef,
}) => {
  const { user, authLoading, authNotice, clearAuthNotice, signIn, logout, masteredCount } = useProgress();
  const [sysOpen, setSysOpen] = useState(false);
  const [sysFilter, setSysFilter] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchScopeAll, setSearchScopeAll] = useState(true);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const sysRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sysRef.current && !sysRef.current.contains(e.target as Node)) setSysOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserMenuOpen(false);
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMobileMoreOpen(false);
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      setTimeout(() => mobileInputRef.current?.focus(), 60);
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (!sysOpen) setSysFilter('');
  }, [sysOpen]);

  const activeMacro = getMacroSystemFor(activeSystem.id);
  const siblingSystems = useMemo(
    () => activeMacro.systemIds.map((id) => SYSTEM_REGISTRY[id]),
    [activeMacro]
  );

  const filteredMacros = useMemo(() => {
    const q = normalizeText(sysFilter);
    return MACRO_SYSTEM_LIST.map((macro) => {
      const items = macro.systemIds
        .map((id) => SYSTEM_REGISTRY[id])
        .filter((s) => {
          if (!q) return true;
          const hay = normalizeText(`${macro.name} ${s.name} ${s.shortName} ${s.tagline}`);
          return hay.includes(q);
        });
      return { macro, items };
    }).filter((g) => g.items.length > 0);
  }, [sysFilter]);

  const results =
    query.trim().length > 0
      ? searchScopeAll
        ? searchAllStructures(query, 14)
        : searchStructures(query, activeSystem.structures).slice(0, 14)
      : [];

  return (
    <>
      <header
        className={`transition-spring top-safe cupertino-glass absolute left-2 right-2 z-30 flex h-[50px] items-center justify-between gap-1.5 rounded-[18px] px-2 sm:left-3.5 sm:right-3.5 sm:h-[54px] sm:gap-2 sm:rounded-[20px] sm:px-3 ${
          immersiveMode ? 'pointer-events-none -translate-y-28 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Left: Home + Index toggle + Brand (md+) + Flex-constrained System Switcher */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden md:flex-none">
          <button
            type="button"
            onClick={onOpenHome}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
            title={`Menú principal (${MACRO_SYSTEM_LIST.length} sistemas)`}
            aria-label="Volver al menú principal"
          >
            <LayoutGrid className="h-4 w-4" />
          </button>

          {/* Desktop left panel toggle */}
          <button
            type="button"
            onClick={onToggleLeftPanel}
            className={`hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition lg:flex ${
              leftPanelOpen
                ? 'border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            title={leftPanelOpen ? 'Ocultar índice' : 'Mostrar índice'}
            aria-label="Mostrar u ocultar índice anatómico"
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </button>

          {/* Brand on sm+ */}
          <button
            type="button"
            onClick={onOpenHome}
            className="hidden shrink-0 items-center gap-2 text-left md:flex"
            title="Ir al menú principal"
          >
            <EvaMonogram />
            <div className="hidden leading-none xl:block">
              <span className="font-display text-[20px] tracking-tight text-[var(--text-primary)]">
                EVA Atlas
              </span>
              <p className="mt-0.5 text-[9.5px] tracking-wide text-[var(--text-muted)]">
                {SYSTEM_LIST.length} láminas · {TOTAL_STRUCTURE_COUNT}
              </p>
            </div>
          </button>

          {/* Universal Grouped System Switcher (flex-1 min-w-0 prevents ANY overlap on 320-360px phones!) */}
          <div ref={sysRef} className="relative min-w-0 flex-1 md:flex-none">
            <button
              type="button"
              onClick={() => setSysOpen((v) => !v)}
              className="flex h-8 w-full max-w-full items-center gap-1.5 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-[11.5px] font-semibold text-[var(--text-primary)] shadow-sm transition hover:border-[var(--accent)]/40 md:w-auto sm:px-3"
              aria-label="Cambiar sistema anatómico"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: activeSystem.accentHex }}
              />
              <span className="min-w-0 flex-1 truncate text-left md:flex-none md:max-w-[126px]">
                {activeSystem.shortName}
              </span>
              <span className="font-mono-code hidden shrink-0 text-[10px] font-normal text-[var(--text-muted)] md:inline">
                {activeSystem.structures.length}
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
            </button>

            {sysOpen && (
              <div className="animate-glass-pop cupertino-glass-strong fixed left-2.5 right-2.5 top-[66px] z-50 flex max-h-[76dvh] flex-col overflow-hidden rounded-[22px] p-2.5 md:absolute md:left-0 md:right-auto md:top-11 md:w-[340px]">
                <div className="flex items-center justify-between gap-2 px-1 pb-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    {MACRO_SYSTEM_LIST.length} Sistemas · {SYSTEM_LIST.length} láminas 3D
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSysOpen(false);
                      onOpenHome();
                    }}
                    className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]"
                  >
                    <LayoutGrid className="h-3 w-3" />
                    <span>Menú</span>
                  </button>
                </div>

                {/* Sibling quick pills inside the active macro-system */}
                {siblingSystems.length > 1 && !sysFilter && (
                  <div className="mb-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2">
                    <p className="mb-1.5 px-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                      En {activeMacro.shortName}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {siblingSystems.map((sib) => {
                        const isCur = sib.id === activeSystem.id;
                        return (
                          <button
                            key={sib.id}
                            type="button"
                            onClick={() => {
                              onChangeSystem(sib.id);
                              setSysOpen(false);
                            }}
                            className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition ${
                              isCur
                                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {sib.shortName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="relative mb-2">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={sysFilter}
                    onChange={(e) => setSysFilter(e.target.value)}
                    placeholder="Filtrar sistema o parte…"
                    className="h-8 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/50 focus:outline-none"
                  />
                </div>

                <div className="custom-scroll flex-1 space-y-2.5 overflow-y-auto pr-0.5">
                  {filteredMacros.map(({ macro, items }) => (
                    <div key={macro.id}>
                      <div className="mb-1 flex items-center gap-1.5 px-2 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: macro.accentHex }} />
                        <span>{macro.name}</span>
                      </div>
                      <div className="space-y-0.5">
                        {items.map((sys) => {
                          const active = sys.id === activeSystem.id;
                          return (
                            <button
                              key={sys.id}
                              type="button"
                              onClick={() => {
                                onChangeSystem(sys.id);
                                setSysOpen(false);
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded-[12px] px-2.5 py-2 text-left transition ${
                                active
                                  ? 'border border-[var(--accent)]/30 bg-[var(--accent-soft)]'
                                  : 'border border-transparent hover:bg-[var(--bg-subtle)]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: sys.accentHex }}
                                  />
                                  <span className="truncate">{sys.shortName}</span>
                                  {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />}
                                </div>
                                <p className="mt-0.5 truncate text-[10.5px] text-[var(--text-secondary)]">
                                  {sys.tagline}
                                </p>
                              </div>
                              <span className="font-mono-code shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                                {sys.structures.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Inline search bar on md+ */}
        <div ref={searchWrapRef} className="relative hidden max-w-sm flex-1 md:block lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              searchScopeAll
                ? `Buscar en ${TOTAL_STRUCTURE_COUNT} estructuras… (/)`
                : `Buscar en ${activeSystem.shortName}… (/)`
            }
            className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-9 pr-14 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)]/60 focus:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
          />
          <button
            type="button"
            onClick={() => setSearchScopeAll((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)]"
            title="Alternar entre buscar en todo el atlas o solo en el sistema actual"
          >
            {searchScopeAll ? 'Todo' : activeSystem.shortName.slice(0, 5)}
          </button>
          {searchFocused && query.trim().length > 0 && (
            <div className="animate-glass-pop cupertino-glass-strong custom-scroll absolute left-0 right-0 top-12 z-50 max-h-80 overflow-y-auto rounded-[20px] p-1.5">
              {results.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                  Sin coincidencias para «{query}».
                </p>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onModeChange('study');
                      onJumpToStructure(item.systemId, item.id);
                      setQuery('');
                      setSearchFocused(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-[14px] px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {item.spanishName}
                      </p>
                      <p className="font-serif-editorial truncate text-[11px] italic text-[var(--text-muted)]">
                        {item.latinName}
                      </p>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: `${SYSTEM_REGISTRY[item.systemId].accentHex}1f`,
                        color: SYSTEM_REGISTRY[item.systemId].accentHex,
                      }}
                    >
                      {SYSTEM_REGISTRY[item.systemId].shortName}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right: compact mobile actions (< md) — ZERO OVERLAP! */}
        <div className="flex shrink-0 items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={() => setMobileSearchOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
            aria-label="Buscar estructura"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleLeftDrawer}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
            aria-label="Abrir índice anatómico"
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onModeChange(mode === 'quiz' ? 'study' : 'quiz')}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
              mode === 'quiz'
                ? 'border-[var(--accent)]/40 bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
            }`}
            aria-label={mode === 'quiz' ? 'Volver a estudio' : 'Abrir quiz'}
          >
            {mode === 'quiz' ? <BookOpen className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
          </button>

          <div ref={moreRef} className="relative">
            <button
              type="button"
              onClick={() => setMobileMoreOpen((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              aria-label="Más opciones"
            >
              {user && user.photoURL ? (
                <img src={user.photoURL} alt="" className="h-6 w-6 rounded-full object-cover" />
              ) : (
                <MoreHorizontal className="h-4 w-4" />
              )}
            </button>

            {mobileMoreOpen && (
              <div className="animate-glass-pop cupertino-glass-strong fixed right-2.5 top-[66px] z-50 w-60 rounded-[20px] p-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    onOpenHome();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <LayoutGrid className="h-4 w-4 text-[var(--accent)]" />
                  <span>Menú principal ({MACRO_SYSTEM_LIST.length} sistemas)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleTheme();
                    setMobileMoreOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  {darkTheme ? <Sun className="h-4 w-4 text-[var(--accent-gold)]" /> : <Moon className="h-4 w-4 text-[var(--text-secondary)]" />}
                  <span>Tema {darkTheme ? 'Marfil (claro)' : 'Carbón (oscuro)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    onOpenAbout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                >
                  <Info className="h-4 w-4 text-[var(--text-secondary)]" />
                  <span>Créditos y licencias</span>
                </button>
                <div className="my-1 border-t border-[var(--border-subtle)]" />
                {user ? (
                  <>
                    <div className="px-3 py-1.5">
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{user.displayName || user.email}</p>
                      <p className="text-[10.5px] font-medium text-[var(--accent-emerald)]">
                        {masteredCount}/{TOTAL_STRUCTURE_COUNT} dominadas
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMoreOpen(false);
                        void logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--accent-rose)] hover:bg-[var(--accent-rose-soft)]"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Cerrar sesión</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => {
                      setMobileMoreOpen(false);
                      void signIn();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-xs font-semibold text-[var(--accent-ink)]"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>{authLoading ? 'Conectando…' : 'Guardar progreso (Google)'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: full desktop actions (md+) */}
        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          <div className="flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => onModeChange('study')}
              className={`flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition ${
                mode === 'study'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--border-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Modo Estudio"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Estudio</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('quiz')}
              className={`flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition ${
                mode === 'quiz'
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--border-subtle)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Modo Quiz"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Quiz</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleLeftDrawer}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] lg:hidden"
            aria-label="Abrir índice anatómico"
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleImmersive}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
            title="Modo inmersivo (I)"
            aria-label="Activar modo inmersivo"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            title={darkTheme ? 'Atelier Marfil' : 'Atelier Carbón'}
            aria-label="Cambiar tema claro u oscuro"
          >
            {darkTheme ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenAbout}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            title="Acerca de EVA Atlas"
            aria-label="Acerca de y créditos"
          >
            <Info className="h-3.5 w-3.5" />
          </button>

          <div ref={userRef} className="relative">
            {user ? (
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-1.5 pr-2.5 text-xs font-medium shadow-sm"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="h-5 w-5 rounded-full object-cover" />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent)]">
                    {(user.displayName || user.email || 'E')[0].toUpperCase()}
                  </span>
                )}
                <span className="font-mono-code hidden text-[11px] font-medium text-[var(--accent-emerald)] xl:inline">
                  {masteredCount}/{TOTAL_STRUCTURE_COUNT}
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void signIn()}
                className="flex h-8 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 text-[11px] font-semibold text-[var(--accent-ink)] shadow-sm transition hover:brightness-110 disabled:opacity-60"
                aria-label="Iniciar sesión para guardar progreso"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{authLoading ? 'Conectando…' : 'Guardar'}</span>
              </button>
            )}

            {userMenuOpen && user && (
              <div className="animate-glass-pop cupertino-glass-strong absolute right-0 top-11 z-50 w-60 rounded-[20px] p-2.5">
                <div className="border-b border-[var(--border-subtle)] px-2 pb-2.5">
                  <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {user.displayName || 'Estudiante'}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">{user.email}</p>
                  <p className="mt-1.5 text-[11px] font-medium text-[var(--accent-emerald)]">
                    {masteredCount} de {TOTAL_STRUCTURE_COUNT} estructuras dominadas
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    void logout();
                  }}
                  className="mt-1.5 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--accent-rose)] transition hover:bg-[var(--accent-rose-soft)]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleRightDrawer}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
            aria-label="Abrir lámina anatómica"
          >
            <PanelRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Auth Notice */}
        {authNotice && (
          <div className="animate-glass-pop cupertino-glass-strong absolute right-0 top-14 z-50 w-80 max-w-[calc(100vw-20px)] rounded-[20px] border-[var(--accent-gold)]/40 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{authNotice.message}</p>
              <button type="button" onClick={clearAuthNotice} className="rounded-full p-0.5 text-[var(--text-muted)]" aria-label="Cerrar aviso">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {authNotice.showExternalLink && (
              <a
                href={authNotice.standaloneUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-ink)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Abrir en el navegador para iniciar sesión</span>
              </a>
            )}
          </div>
        )}
      </header>

      {/* Spotlight Search Overlay for Mobile */}
      {mobileSearchOpen && (
        <div className="animate-fade-soft fixed inset-0 z-50 flex flex-col bg-black/35 p-3 backdrop-blur-md md:hidden">
          <div className="animate-glass-pop cupertino-glass-strong flex max-h-[82dvh] flex-col overflow-hidden rounded-[24px]">
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] p-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <input
                ref={mobileInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar hueso, músculo, órgano…"
                className="h-9 flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className="rounded-full p-1.5 text-[var(--text-muted)]"
                aria-label="Cerrar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 border-b border-[var(--border-subtle)] px-3 py-2">
              <button
                type="button"
                onClick={() => setSearchScopeAll(true)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  searchScopeAll ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Todo el Atlas ({SYSTEM_LIST.length} láminas)
              </button>
              <button
                type="button"
                onClick={() => setSearchScopeAll(false)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  !searchScopeAll ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Solo {activeSystem.shortName}
              </button>
            </div>
            <div className="custom-scroll flex-1 overflow-y-auto p-2">
              {query.trim().length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                  Escribe por ejemplo «fémur», «cóclea», «Wirsung», «coronaria», «hipocampo» o «tráquea».
                </p>
              ) : results.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                  Sin resultados para «{query}».
                </p>
              ) : (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onModeChange('study');
                      onJumpToStructure(item.systemId, item.id);
                      setQuery('');
                      setMobileSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-2xl px-3 py-3 text-left active:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{item.spanishName}</p>
                      <p className="font-serif-editorial truncate text-xs italic text-[var(--text-muted)]">{item.latinName}</p>
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: `${SYSTEM_REGISTRY[item.systemId].accentHex}1f`,
                        color: SYSTEM_REGISTRY[item.systemId].accentHex,
                      }}
                    >
                      {SYSTEM_REGISTRY[item.systemId].shortName}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileSearchOpen(false)} />
        </div>
      )}
    </>
  );
};
