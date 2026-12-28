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
  onToggleLeftDrawer: () => void;
  onToggleRightDrawer: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  darkTheme,
  onToggleTheme,
  onOpenAbout,
  onSelectBone,
  onToggleLeftDrawer,
  onToggleRightDrawer,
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
    <header className="relative z-40 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 sm:px-4">
      {/* Left: mobile drawer + brand + system switcher */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleLeftDrawer}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Abrir índice anatómico"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/15 ring-1 ring-[var(--accent)]/40">
            <span className="font-serif-editorial text-base font-semibold text-[var(--accent)]">E</span>
          </div>
          <div className="hidden leading-tight sm:block">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-[var(--text-primary)]">EVA Atlas</span>
              <span className="rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                3D
              </span>
            </div>
            <p className="text-[10px] text-[var(--text-muted)]">Dedicado a Eva · Medicina</p>
          </div>
        </div>

        {/* Modular System Selector */}
        <div ref={sysRef} className="relative ml-1 hidden md:block">
          <button
            type="button"
            onClick={() => setSysOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Sistema Esquelético</span>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          </button>

          {sysOpen && (
            <div className="absolute left-0 top-11 z-50 w-72 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1.5 shadow-2xl">
              <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Sistemas del Atlas
              </p>
              {ANATOMICAL_SYSTEMS.map((sys) => (
                <button
                  key={sys.id}
                  type="button"
                  disabled={sys.comingSoon}
                  onClick={() => setSysOpen(false)}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                    sys.comingSoon
                      ? 'cursor-not-allowed opacity-60'
                      : 'bg-[var(--accent-soft)]'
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
                        : 'bg-emerald-500/15 text-emerald-500'
                    }`}
                  >
                    {sys.phase}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center: Quick Search */}
      <div ref={searchWrapRef} className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar hueso, latín TA2 o accidente… (/)"
          className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-8 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Limpiar búsqueda"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {searchFocused && query.trim().length > 0 && (
          <div className="custom-scroll absolute left-0 right-0 top-11 z-50 max-h-80 overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1.5 shadow-2xl">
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
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--bg-subtle)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {bone.spanishName}
                    </p>
                    <p className="truncate font-serif-editorial text-[11px] italic text-[var(--text-muted)]">
                      {bone.latinName}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                    {bone.subgroup}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right: Mode toggle, theme, credits, auth */}
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('study')}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              mode === 'study'
                ? 'bg-[var(--accent)] text-slate-950 shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Estudio</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('quiz')}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              mode === 'quiz'
                ? 'bg-[var(--accent)] text-slate-950 shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Quiz</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          aria-label="Cambiar tema claro u oscuro"
        >
          {darkTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:flex"
          aria-label="Acerca de y créditos"
        >
          <Info className="h-4 w-4" />
        </button>

        {/* Auth Button */}
        <div ref={userRef} className="relative">
          {user ? (
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              className="flex h-8 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-1.5 pr-2.5 text-xs font-medium hover:border-[var(--border-strong)]"
            >
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="h-5 w-5 rounded-full object-cover" />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)]/20 text-[10px] font-bold text-[var(--accent)]">
                  {(user.displayName || user.email || 'E')[0].toUpperCase()}
                </span>
              )}
              <span className="hidden font-mono-code text-[11px] text-emerald-500 xl:inline">
                {masteredCount}/{BONES.length}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void signIn()}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-slate-950 disabled:opacity-60"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{authLoading ? 'Conectando…' : 'Guardar progreso'}</span>
            </button>
          )}

          {userMenuOpen && user && (
            <div className="absolute right-0 top-10 z-50 w-60 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2 shadow-2xl">
              <div className="border-b border-[var(--border-subtle)] px-2 pb-2">
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                  {user.displayName || 'Estudiante'}
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">{user.email}</p>
                <p className="mt-1 text-[11px] text-emerald-500">
                  {masteredCount} de {BONES.length} estructuras dominadas
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  void logout();
                }}
                className="mt-1.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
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
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] lg:hidden"
          aria-label="Abrir panel de detalles"
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>

      {/* Auth Popup Fallback Banner */}
      {authNotice && (
        <div className="absolute right-3 top-16 z-50 w-80 rounded-xl border border-amber-500/40 bg-[var(--bg-elevated)] p-3 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{authNotice.message}</p>
            <button
              type="button"
              onClick={clearAuthNotice}
              className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
              className="mt-2.5 flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950"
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
