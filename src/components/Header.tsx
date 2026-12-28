import React, { useState, useRef, useEffect } from 'react';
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
  X,
} from 'lucide-react';
import {
  SYSTEM_LIST,
  TOTAL_STRUCTURE_COUNT,
  searchAllStructures,
  type SystemDefinition,
  type SystemId,
} from '../data/systems';
import { searchStructures } from '../data/anatomyTypes';
import { useProgress } from '../context/ProgressContext';

interface HeaderProps {
  activeSystem: SystemDefinition;
  onChangeSystem: (systemId: SystemId) => void;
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
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchScopeAll, setSearchScopeAll] = useState(true);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const sysRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sysRef.current && !sysRef.current.contains(e.target as Node)) setSysOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserMenuOpen(false);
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

  const results =
    query.trim().length > 0
      ? searchScopeAll
        ? searchAllStructures(query, 12)
        : searchStructures(query, activeSystem.structures).slice(0, 12)
      : [];

  return (
    <>
      <header
        className={`transition-spring pt-safe absolute left-2.5 right-2.5 top-2.5 z-30 flex min-h-[52px] items-center justify-between gap-1.5 rounded-[20px] px-2 sm:left-3.5 sm:right-3.5 sm:top-3 sm:gap-2 sm:px-3 cupertino-glass ${
          immersiveMode ? 'pointer-events-none -translate-y-28 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Left: drawers + brand + universal System Switcher */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleLeftDrawer}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] lg:hidden"
            aria-label="Abrir índice anatómico"
          >
            <PanelLeft className="h-4 w-4" />
          </button>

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

          <div className="hidden items-center gap-2 sm:flex">
            <EvaMonogram />
            <div className="hidden leading-none md:block">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-[20px] tracking-tight text-[var(--text-primary)]">
                  EVA Atlas
                </span>
              </div>
              <p className="mt-0.5 text-[9.5px] tracking-wide text-[var(--text-muted)]">
                Para Eva · {TOTAL_STRUCTURE_COUNT} piezas
              </p>
            </div>
          </div>

          {/* Universal System Switcher (visible on ALL screen sizes!) */}
          <div ref={sysRef} className="relative min-w-0">
            <button
              type="button"
              onClick={() => setSysOpen((v) => !v)}
              className="flex h-9 min-w-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-[11px] font-semibold text-[var(--text-primary)] shadow-sm transition hover:border-[var(--accent)]/40 sm:px-3"
              aria-label="Cambiar sistema anatómico"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: activeSystem.accentHex }}
              />
              <span className="truncate max-w-[92px] sm:max-w-[130px]">{activeSystem.shortName}</span>
              <span className="font-mono-code hidden text-[10px] font-normal text-[var(--text-muted)] sm:inline">
                {activeSystem.structures.length}
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
            </button>

            {sysOpen && (
              <div className="animate-glass-pop cupertino-glass-strong fixed left-3 right-3 top-[68px] z-50 rounded-[22px] p-2 sm:absolute sm:left-0 sm:right-auto sm:top-12 sm:w-80">
                <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  6 Sistemas Interactivos · {TOTAL_STRUCTURE_COUNT} estructuras
                </p>
                <div className="custom-scroll max-h-[65dvh] space-y-1 overflow-y-auto">
                  {SYSTEM_LIST.map((sys) => {
                    const active = sys.id === activeSystem.id;
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => {
                          onChangeSystem(sys.id);
                          setSysOpen(false);
                        }}
                        className={`flex w-full items-start justify-between gap-2 rounded-[14px] px-3 py-2.5 text-left transition ${
                          active
                            ? 'border border-[var(--accent)]/30 bg-[var(--accent-soft)]'
                            : 'border border-transparent hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: sys.accentHex }}
                            />
                            <span className="truncate">{sys.name}</span>
                            {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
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
            )}
          </div>
        </div>

        {/* Center: Inline search bar on tablet/laptop/desktop */}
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
                ? 'Buscar en los 6 sistemas… (/)'
                : `Buscar en ${activeSystem.shortName}… (/)`
            }
            className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-9 pr-14 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)]/60 focus:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
          />
          <button
            type="button"
            onClick={() => setSearchScopeAll((v) => !v)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--text-secondary)] hover:text-[var(--accent)]"
            title="Cambiar entre buscar en todo el atlas o solo en el sistema actual"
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
                        backgroundColor: `${item.regionColor}1f`,
                        color: item.regionColor,
                      }}
                    >
                      {SYSTEM_LIST.find((s) => s.id === item.systemId)?.shortName}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {/* Mobile Search trigger */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] md:hidden"
            aria-label="Buscar estructura"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Segmented Study | Quiz */}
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
              <span className="hidden sm:inline">Estudio</span>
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
              <span className="hidden sm:inline">Quiz</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleImmersive}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)] sm:flex"
            title="Modo inmersivo (I)"
            aria-label="Activar modo inmersivo"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] sm:h-8 sm:w-8"
            title={darkTheme ? 'Atelier Marfil' : 'Atelier Carbón'}
            aria-label="Cambiar tema claro u oscuro"
          >
            {darkTheme ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onOpenAbout}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] sm:flex"
            title="Acerca de EVA Atlas"
            aria-label="Acerca de y créditos"
          >
            <Info className="h-3.5 w-3.5" />
          </button>

          {/* Auth */}
          <div ref={userRef} className="relative">
            {user ? (
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-1.5 pr-2 text-xs font-medium shadow-sm sm:h-8 sm:pr-2.5"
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
                className="flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-2.5 text-[11px] font-semibold text-[var(--accent-ink)] shadow-sm transition hover:brightness-110 disabled:opacity-60 sm:h-8 sm:px-3"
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
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] md:flex lg:hidden"
            aria-label="Abrir lámina anatómica"
          >
            <PanelRight className="h-4 w-4" />
          </button>
        </div>

        {/* Auth Notice */}
        {authNotice && (
          <div className="animate-glass-pop cupertino-glass-strong absolute right-0 top-16 z-50 w-80 max-w-[calc(100vw-24px)] rounded-[20px] border-[var(--accent-gold)]/40 p-3.5">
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
                Todo el Atlas (6 sistemas)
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
                  Escribe por ejemplo «fémur», «deltoides», «coronaria», «hipocampo» o «tráquea».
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
                      style={{ backgroundColor: `${item.regionColor}1f`, color: item.regionColor }}
                    >
                      {SYSTEM_LIST.find((s) => s.id === item.systemId)?.shortName}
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
