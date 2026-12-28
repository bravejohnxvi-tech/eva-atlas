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
  Lock,
  ExternalLink,
  CheckCircle2,
  Maximize2,
  X,
} from 'lucide-react';
import { ANATOMICAL_SYSTEMS } from '../data/systems';
import { BONES, searchBones } from '../data/skeletal/bones';
import { useProgress } from '../context/ProgressContext';

interface HeaderProps {
  mode: 'study' | 'quiz';
  onModeChange: (mode: 'study' | 'quiz') => void;
  darkTheme: boolean;
  onToggleTheme: () => void;
  onOpenAbout: () => void;
  onSelectBone: (boneId: string) => void;
  leftPanelOpen: boolean;
  onToggleLeftPanel: () => void;
  onToggleLeftDrawer: () => void;
  onToggleRightDrawer: () => void;
  immersiveMode: boolean;
  onToggleImmersive: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

const EvaMonogram: React.FC = () => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="h-8 w-8 shrink-0"
    aria-hidden="true"
  >
    <rect
      x="1"
      y="1"
      width="34"
      height="34"
      rx="11"
      fill="var(--accent-soft)"
      stroke="var(--accent)"
      strokeOpacity="0.38"
      strokeWidth="1"
    />
    <path
      d="M9.5 23.5C11.8 14.8 18.2 9.5 26.5 11.2"
      stroke="var(--accent-gold)"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeOpacity="0.85"
    />
    <circle cx="25.6" cy="11.5" r="2" fill="var(--accent)" />
    <text
      x="17.2"
      y="24.2"
      textAnchor="middle"
      fill="var(--accent)"
      fontFamily="'Instrument Serif', 'Source Serif 4', Georgia, serif"
      fontSize="20"
      fontWeight="400"
    >
      E
    </text>
  </svg>
);

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  darkTheme,
  onToggleTheme,
  onOpenAbout,
  onSelectBone,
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
  const [searchFocused, setSearchFocused] = useState(false);

  const sysRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sysRef.current && !sysRef.current.contains(e.target as Node)) setSysOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserMenuOpen(false);
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results = query.trim().length > 0 ? searchBones(query).slice(0, 10) : [];

  return (
    <header
      className={`transition-spring absolute left-3 right-3 top-3 z-30 flex h-[54px] items-center justify-between gap-2 rounded-[20px] px-2.5 sm:left-3.5 sm:right-3.5 sm:px-3.5 cupertino-glass ${
        immersiveMode ? 'pointer-events-none -translate-y-24 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Left: drawer toggles + bespoke brand + system switcher */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleLeftDrawer}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Abrir índice anatómico"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleLeftPanel}
          className={`hidden h-8 w-8 items-center justify-center rounded-xl border transition lg:flex ${
            leftPanelOpen
              ? 'border-[var(--accent)]/30 bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
          title={leftPanelOpen ? 'Ocultar índice' : 'Mostrar índice'}
          aria-label="Mostrar u ocultar índice anatómico"
        >
          <PanelLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-2.5">
          <EvaMonogram />
          <div className="hidden leading-none sm:block">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-[21px] tracking-tight text-[var(--text-primary)]">
                EVA Atlas
              </span>
              <span className="rounded-full border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Para Eva
              </span>
            </div>
            <p className="mt-0.5 text-[10px] tracking-wide text-[var(--text-muted)]">
              Atelier Anatómico 3D
            </p>
          </div>
        </div>

        {/* Modular System Selector */}
        <div ref={sysRef} className="relative ml-1 hidden xl:block">
          <button
            type="button"
            onClick={() => setSysOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
            <span>Sistema Esquelético</span>
            <ChevronDown className="h-3 w-3 text-[var(--text-muted)]" />
          </button>

          {sysOpen && (
            <div className="animate-glass-pop cupertino-glass-strong absolute left-0 top-12 z-50 w-76 rounded-[20px] p-2">
              <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Sistemas del Atelier
              </p>
              <div className="space-y-1">
                {ANATOMICAL_SYSTEMS.map((sys) => (
                  <button
                    key={sys.id}
                    type="button"
                    disabled={sys.comingSoon}
                    onClick={() => setSysOpen(false)}
                    className={`flex w-full items-start justify-between gap-2 rounded-[14px] px-2.5 py-2 text-left transition ${
                      sys.comingSoon
                        ? 'cursor-not-allowed opacity-60'
                        : 'border border-[var(--accent)]/25 bg-[var(--accent-soft)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                        {sys.comingSoon ? (
                          <Lock className="h-3 w-3 text-[var(--text-muted)]" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                        )}
                        <span>{sys.name}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                        {sys.description}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
                        sys.comingSoon
                          ? 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                          : 'bg-[var(--accent-emerald-soft)] text-[var(--accent-emerald)]'
                      }`}
                    >
                      {sys.phase}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center: Cupertino recessed search capsule */}
      <div ref={searchWrapRef} className="relative max-w-md flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar hueso, latín TA2 o accidente… (/)"
          className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-9 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)]/60 focus:bg-[var(--bg-elevated)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Limpiar búsqueda"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {searchFocused && query.trim().length > 0 && (
          <div className="animate-glass-pop cupertino-glass-strong custom-scroll absolute left-0 right-0 top-12 z-50 max-h-80 overflow-y-auto rounded-[20px] p-1.5">
            {results.length === 0 ? (
              <p className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                Sin coincidencias para «{query}».
              </p>
            ) : (
              results.map((bone) => (
                <button
                  key={bone.id}
                  type="button"
                  onClick={() => {
                    onModeChange('study');
                    onSelectBone(bone.id);
                    setQuery('');
                    setSearchFocused(false);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-[14px] px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {bone.spanishName}
                    </p>
                    <p className="font-serif-editorial truncate text-[11px] italic text-[var(--text-muted)]">
                      {bone.latinName}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                    {bone.subgroup}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right: Segmented control, immersive mode, theme, credits, auth */}
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('study')}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 ${
              mode === 'study'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--border-subtle)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Estudio</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('quiz')}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 ${
              mode === 'quiz'
                ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-sm ring-1 ring-[var(--border-subtle)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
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
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          title={darkTheme ? 'Cambiar a Atelier Marfil' : 'Cambiar a Atelier Carbón'}
          aria-label="Cambiar tema claro u oscuro"
        >
          {darkTheme ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          className="hidden h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:flex"
          title="Acerca de EVA Atlas"
          aria-label="Acerca de y créditos"
        >
          <Info className="h-3.5 w-3.5" />
        </button>

        {/* Auth Button */}
        <div ref={userRef} className="relative">
          {user ? (
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              className="flex h-8 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-1.5 pr-2.5 text-xs font-medium shadow-sm transition hover:border-[var(--border-strong)]"
            >
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="h-5 w-5 rounded-full object-cover" />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent)]">
                  {(user.displayName || user.email || 'E')[0].toUpperCase()}
                </span>
              )}
              <span className="font-mono-code hidden text-[11px] font-medium text-[var(--accent-emerald)] xl:inline">
                {masteredCount}/{BONES.length}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void signIn()}
              className="flex h-8 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3 text-[11px] font-semibold text-[var(--accent-ink)] shadow-sm transition hover:brightness-110 disabled:opacity-60"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{authLoading ? 'Conectando…' : 'Guardar'}</span>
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
                  {masteredCount} de {BONES.length} estructuras dominadas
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
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Abrir panel de detalles"
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>

      {/* Auth Popup Fallback Banner */}
      {authNotice && (
        <div className="animate-glass-pop cupertino-glass-strong absolute right-0 top-16 z-50 w-80 rounded-[20px] border-[var(--accent-gold)]/40 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{authNotice.message}</p>
            <button
              type="button"
              onClick={clearAuthNotice}
              className="rounded-full p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Cerrar aviso"
            >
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
  );
};
