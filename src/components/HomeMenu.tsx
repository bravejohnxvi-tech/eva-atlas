import { NEUROMUSCULAR } from '../data/histology/neuromuscular';
import { simulations, type Simulation } from '../engine/simulations';
import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bone,
  Brain,
  ChevronRight,
  Compass,
  Droplets,
  Eye,
  GraduationCap,
  Heart,
  HeartPulse,
  Info,
  LogIn,
  LogOut,
  Microscope,
  Moon,
  Search,
  Shield,
  Sparkles,
  Sun,
  User as UserIcon,
  Utensils,
  Wind,
  X,
} from 'lucide-react';
import {
  MACRO_SYSTEM_LIST,
  MACRO_SYSTEM_REGISTRY,
  SYSTEM_LIST,
  SYSTEM_REGISTRY,
  TOTAL_CLINICAL_QUESTION_COUNT,
  TOTAL_STRUCTURE_COUNT,
  TOTAL_TOUR_STOP_COUNT,
  searchAllStructures,
  type MacroSystemId,
  type SystemDefinition,
  type SystemId,
} from '../data/systems';
import { useProgress } from '../context/ProgressContext';

interface HomeMenuProps {
  activeSystem: SystemDefinition;
  darkTheme: boolean;
  onToggleTheme: () => void;
  onOpenAbout: () => void;
  onLaunch: (id: SystemId, sim: Simulation) => void;
  onEnterSystem: (systemId: SystemId, mode?: 'study' | 'quiz') => void;
  onJumpToStructure: (systemId: SystemId, structureId: string) => void;
}

const MACRO_ICONS: Record<MacroSystemId, React.ComponentType<{ className?: string }>> = {
  locomotor: Bone,
  cardiovascular: HeartPulse,
  nervioso: Brain,
  respiratorio: Wind,
  digestivo: Utensils,
  urinario: Droplets,
  endocrino: Sparkles,
  linfatico: Shield,
  sentidos: Eye,
  reproductor: Activity,
  histologia: Microscope,
  'materno-fetal': Heart,
};

const EvaMonogram: React.FC = () => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 shrink-0" aria-hidden="true">
    <rect x="1" y="1" width="34" height="34" rx="11" fill="var(--accent-soft)" stroke="var(--accent)" strokeOpacity="0.38" strokeWidth="1" />
    <path d="M9.5 23.5C11.8 14.8 18.2 9.5 26.5 11.2" stroke="var(--accent-gold)" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.85" />
    <circle cx="25.6" cy="11.5" r="2" fill="var(--accent)" />
    <text x="17.2" y="24.2" textAnchor="middle" fill="var(--accent)" fontFamily="'Instrument Serif', 'Source Serif 4', Georgia, serif" fontSize="20" fontWeight="400">E</text>
  </svg>
);

export const HomeMenu: React.FC<HomeMenuProps> = ({
  activeSystem,
  darkTheme,
  onToggleTheme,
  onOpenAbout,
  onEnterSystem,
  onLaunch,
  onJumpToStructure,
}) => {
  const { user, authLoading, signIn, logout, progressMap, masteredCount } = useProgress();
  const [gallery,setGallery] = useState(false);
  const [macroFilter, setMacroFilter] = useState<'todos' | 'expansion' | MacroSystemId>('todos');
  const [query, setQuery] = useState('');
  const [userOpen, setUserOpen] = useState(false);

  const searchResults = useMemo(
    () => (query.trim().length > 0 ? searchAllStructures(query, 12) : []),
    [query]
  );

  const visibleMacros = useMemo(() => {
    if (macroFilter === 'todos') return MACRO_SYSTEM_LIST;
    if (macroFilter === 'expansion') {
      return [{
        ...MACRO_SYSTEM_REGISTRY.histologia,
        name: 'Del nervio al movimiento',
        description: 'Expansión 1 · Sigue la señal desde el axón hasta la contracción del sarcómero.',
        systemIds: NEUROMUSCULAR.map((s) => s.id),
      }];
    }
    return [MACRO_SYSTEM_REGISTRY[macroFilter]];
  }, [macroFilter]);

  const globalPct = Math.round((masteredCount / Math.max(1, TOTAL_STRUCTURE_COUNT)) * 100);

  return (
    <div className="atelier-stage custom-scroll relative h-full w-full overflow-y-auto text-[var(--text-primary)]">
      {/* Top sticky glass bar */}
      <div className="sticky top-0 z-30 px-2.5 pt-2.5 sm:px-5 sm:pt-3.5">
        <header className="cupertino-glass mx-auto flex h-[54px] max-w-6xl items-center justify-between gap-2 rounded-[20px] px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <EvaMonogram />
            <div className="min-w-0 leading-none">
              <h1 className="font-display truncate text-[22px] tracking-tight text-[var(--text-primary)]">
                EVA Atlas
              </h1>
              <p className="mt-0.5 truncate text-[10px] tracking-wide text-[var(--text-muted)]">
                Atelier Anatómico · Para Eva
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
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
              title="Créditos y licencias"
              aria-label="Acerca de EVA Atlas"
            >
              <Info className="h-3.5 w-3.5" />
            </button>

            <div className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setUserOpen((v) => !v)}
                  className="flex h-8 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-1 pr-2.5 text-[11px] font-medium shadow-sm"
                  aria-label="Cuenta de estudiante"
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="h-6 w-6 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-bold text-[var(--accent)]">
                      {(user.displayName || user.email || 'E')[0].toUpperCase()}
                    </span>
                  )}
                  <span className="font-mono-code hidden text-[10.5px] text-[var(--accent-emerald)] sm:inline">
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
                  <span className="hidden sm:inline">{authLoading ? 'Conectando…' : 'Guardar'}</span>
                </button>
              )}

              {userOpen && user && (
                <div className="animate-glass-pop cupertino-glass-strong absolute right-0 top-10 z-50 w-56 rounded-[20px] p-2.5">
                  <div className="border-b border-[var(--border-subtle)] px-2 pb-2">
                    <p className="flex items-center gap-1.5 truncate text-xs font-semibold">
                      <UserIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span className="truncate">{user.displayName || 'Estudiante'}</span>
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-[var(--text-muted)]">{user.email}</p>
                    <p className="mt-1 text-[10.5px] font-medium text-[var(--accent-emerald)]">
                      {masteredCount} / {TOTAL_STRUCTURE_COUNT} dominadas ({globalPct}%)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserOpen(false);
                      void logout();
                    }}
                    className="mt-1.5 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--accent-rose)] hover:bg-[var(--accent-rose-soft)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-3 pb-16 pt-6 sm:px-5 sm:pt-8">
        {/* Hero Card */}
        <section className="cupertino-glass relative overflow-hidden rounded-[28px] p-5 sm:p-8">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-[var(--accent-gold)]/12 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-3 py-1 text-[10.5px] font-semibold text-[var(--accent)]">
                <Sparkles className="h-3 w-3" />
                <span>Edición dedicada a Eva · Open Source</span>
              </div>
              <h2 className="font-display mt-3 text-[40px] leading-[0.98] tracking-tight text-[var(--text-primary)] sm:text-[54px]">
                Atlas Anatómico 3D
              </h2>
              <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                Explora <strong>{MACRO_SYSTEM_LIST.length} sistemas del cuerpo humano</strong> y{' '}
                <strong>{SYSTEM_LIST.length} láminas 3D interactivas</strong> con animaciones fisiológicas,
                planos de corte, vistas explosionadas y casos clínicos pensados para 1.º y 2.º año de medicina.
              </p>

              {/* Stats strip */}
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium">
                <span className="cupertino-card rounded-full px-3 py-1 text-[var(--text-primary)]">
                  <strong className="font-mono-code text-[var(--accent)]">{MACRO_SYSTEM_LIST.length}</strong> sistemas
                </span>
                <span className="cupertino-card rounded-full px-3 py-1 text-[var(--text-primary)]">
                  <strong className="font-mono-code text-[var(--accent)]">{SYSTEM_LIST.length}</strong> láminas 3D
                </span>
                <span className="cupertino-card rounded-full px-3 py-1 text-[var(--text-primary)]">
                  <strong className="font-mono-code text-[var(--accent)]">{TOTAL_STRUCTURE_COUNT}</strong> estructuras
                </span>
                <span className="cupertino-card rounded-full px-3 py-1 text-[var(--text-primary)]">
                  <strong className="font-mono-code text-[var(--accent-emerald)]">{TOTAL_CLINICAL_QUESTION_COUNT}</strong> casos clínicos
                </span>
                <span className="cupertino-card hidden rounded-full px-3 py-1 text-[var(--text-primary)] sm:inline-flex">
                  <strong className="font-mono-code mr-1 text-[var(--accent-gold)]">{TOTAL_TOUR_STOP_COUNT}</strong> paradas guiadas
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
              <button
                type="button"
                onClick={() => onEnterSystem(activeSystem.id, 'study')}
                className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-[var(--accent-ink)] shadow-sm transition hover:brightness-110"
              >
                <Compass className="h-4 w-4" />
                <span>Continuar: {activeSystem.shortName}</span>
              </button>
              <button
                type="button"
                onClick={() => onEnterSystem(activeSystem.id, 'quiz')}
                className="cupertino-card flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
              >
                <GraduationCap className="h-4 w-4 text-[var(--accent)]" />
                <span>Quiz rápido</span>
              </button>
            </div>
          </div>

          {/* Global search inside Main Menu */}
          <div className="relative z-20 mt-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--accent)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Buscar entre ${TOTAL_STRUCTURE_COUNT} estructuras: fémur, hipófisis, mitocondria, placenta, ciático…`}
                className="h-12 w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] pl-11 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-sm transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {query.trim().length > 0 && (
              <div className="animate-glass-pop cupertino-glass-strong custom-scroll mt-2.5 max-h-72 overflow-y-auto rounded-[22px] p-2">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-5 text-center text-xs text-[var(--text-muted)]">
                    No se encontraron estructuras para «{query}».
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {searchResults.map((item) => {
                      const sys = SYSTEM_REGISTRY[item.systemId];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onJumpToStructure(item.systemId, item.id);
                            setQuery('');
                          }}
                          className="flex items-center justify-between gap-2 rounded-[14px] px-3 py-2.5 text-left transition hover:bg-[var(--bg-subtle)]"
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
                            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{ backgroundColor: `${sys.accentHex}1f`, color: sys.accentHex }}
                          >
                            {sys.shortName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Global progress note when signed in */}
        {user && (
          <div className="cupertino-card mt-4 flex items-center gap-3 rounded-[18px] px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-[var(--text-secondary)]">Progreso global en EVA Atlas</span>
                <span className="font-mono-code text-[var(--accent-emerald)]">
                  {masteredCount} / {TOTAL_STRUCTURE_COUNT} ({globalPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-emerald)] transition-all duration-300"
                  style={{ width: `${globalPct}%` }}
                />
              </div>
            </div>
          </div>
        )}

        <nav className="cupertino-card mt-5 flex w-fit max-w-full rounded-full p-1 text-[11px] font-semibold sm:text-xs" aria-label="Catálogo">
          {['Láminas 3D','Animaciones y Simulaciones'].map((title,i)=>(
            <button key={title} aria-pressed={gallery===!!i} onClick={()=>setGallery(!!i)}
              className={`flex items-center gap-1 rounded-full px-2.5 py-2 sm:px-4 ${gallery===!!i ? 'bg-[var(--accent-emerald)] text-white shadow-sm' : 'text-[var(--text-secondary)]'}`}>
              {i===1 && <Activity size={15}/>}{title}
            </button>
          ))}
        </nav>

        {/* Macro-System Filter Chips */}
        <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setMacroFilter('todos')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition ${
              macroFilter === 'todos'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                : 'cupertino-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Todos ({MACRO_SYSTEM_LIST.length})
          </button>
          <button
            type="button"
            aria-pressed={macroFilter === 'expansion'}
            onClick={() => setMacroFilter('expansion')}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition ${macroFilter === 'expansion' ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'cupertino-card text-[var(--accent-emerald)]'}`}
          >
            <Sparkles size={13} /> Del nervio al movimiento
          </button>
          {MACRO_SYSTEM_LIST.map((m) => {
            const active = macroFilter === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMacroFilter(m.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold transition ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                    : 'cupertino-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: active ? '#fffaf5' : m.accentHex }}
                />
                <span>{m.shortName}</span>
              </button>
            );
          })}
        </div>

        {gallery ? (
          <section aria-label="Galería de simulaciones" className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleMacros.flatMap(m=>m.systemIds).map(id=>{
              const sys = SYSTEM_REGISTRY[id];
              return <article key={id} className="cupertino-glass overflow-hidden rounded-[22px]">
                <img className="aspect-[4/3] w-full object-contain" src={`/thumbnails/${id}.webp`} alt={`Modelo 3D de ${sys.name}`} width={480} height={360} loading="lazy" decoding="async"/>
                <div className="space-y-1.5 p-3">
                  <h3 className="font-display text-2xl">{sys.shortName}</h3>
                  {simulations[id].map(sim=>
                    <button key={sim.id} onClick={()=>onLaunch(id,sim)} className="cupertino-card flex w-full items-center gap-2 rounded-xl p-2.5 text-left text-xs font-semibold hover:text-[var(--accent)]">
                      <Activity size={15} className="shrink-0 text-[var(--accent-emerald)]"/>{sim.name}
                    </button>
                  )}
                </div>
              </article>;
            })}
          </section>
        ) : (

        <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleMacros.map((macro) => {
            const Icon = MACRO_ICONS[macro.iconKey];
            const subSystems = macro.systemIds.map((id) => SYSTEM_REGISTRY[id]);
            const macroStructs = subSystems.flatMap((s) => s.structures);
            const macroDone = macroStructs.filter((s) => progressMap[s.id]?.status === 'mastered').length;
            const macroPct = Math.round((macroDone / Math.max(1, macroStructs.length)) * 100);

            return (
              <article
                key={macro.id}
                className="cupertino-glass flex flex-col rounded-[24px] p-4 transition-spring hover:border-[var(--border-strong)] sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]"
                      style={{
                        backgroundColor: `${macro.accentHex}1c`,
                        color: macro.accentHex,
                        border: `1px solid ${macro.accentHex}38`,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-[24px] leading-[1.04] text-[var(--text-primary)]">
                        {macro.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                        {subSystems.length} {subSystems.length === 1 ? 'lámina' : 'láminas'} · {macroStructs.length} estructuras
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {macro.description}
                </p>

                {user && (
                  <div className="mt-3">
                    <div className="flex justify-between text-[10px] font-medium text-[var(--text-muted)]">
                      <span>Dominado</span>
                      <span className="font-mono-code text-[var(--accent-emerald)]">
                        {macroDone}/{macroStructs.length} ({macroPct}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-emerald)]"
                        style={{ width: `${macroPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Clickable list of every part / 3D model inside this macro-system */}
                <div className="mt-3.5 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                  {subSystems.map((sys) => {
                    const sysDone = sys.structures.filter((s) => progressMap[s.id]?.status === 'mastered').length;
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        onClick={() => onEnterSystem(sys.id, 'study')}
                        className="group flex w-full items-center justify-between gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/75 px-3 py-2 text-left transition hover:border-[var(--accent)]/45 hover:bg-[var(--bg-elevated)]"
                      >
                        <img className="w-11 shrink-0 rounded-[9px] border border-[var(--border-subtle)] sm:w-16" src={`/thumbnails/${sys.id}.webp`} alt={`Modelo 3D de ${sys.name}`} width={480} height={360} loading="lazy" decoding="async"/>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: sys.accentHex }}
                            />
                            <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                              {sys.shortName}
                            </span>
                            {sys.animation && (
                              <span className="hidden rounded-full bg-[var(--accent-emerald-soft)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--accent-emerald)] 2xl:inline">
                                {sys.animation.label}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-[10.5px] text-[var(--text-muted)]">
                            {sys.tagline}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="font-mono-code rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                            {user && sysDone > 0 ? `${sysDone}/` : ''}
                            {sys.structures.length}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </section>
        )}

        <footer className="mt-10 pb-safe text-center text-[11px] text-[var(--text-muted)]">
          <p>
            EVA Atlas · Código abierto bajo licencia MIT · Modelos anatómicos abiertos (BodyParts3D / OrganUI / HRA).
          </p>
        </footer>
      </main>
    </div>
  );
};
