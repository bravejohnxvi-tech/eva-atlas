import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Bookmark,
  CheckCircle2,
  RotateCcw,
  Filter,
  X,
} from 'lucide-react';
import { searchStructures, type AnatomyStructure, type SystemDefinition } from '../data/anatomyTypes';
import { useProgress } from '../context/ProgressContext';

interface AnatomyTreeSidebarProps {
  system: SystemDefinition;
  selectedId: string | null;
  hiddenIds: Set<string>;
  onSelect: (id: string) => void;
  onToggleHideIds: (ids: string[], hide: boolean) => void;
  onRestoreAllVisibility: () => void;
  desktopVisible: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const AnatomyTreeSidebar: React.FC<AnatomyTreeSidebarProps> = ({
  system,
  selectedId,
  hiddenIds,
  onSelect,
  onToggleHideIds,
  onRestoreAllVisibility,
  desktopVisible,
  mobileOpen,
  onCloseMobile,
}) => {
  const { progressMap } = useProgress();
  const [filterQuery, setFilterQuery] = useState('');
  const [chip, setChip] = useState<string>('todos');
  const [expandedRegions, setExpandedRegions] = useState<Record<string, boolean>>({});
  const [expandedSubgroups, setExpandedSubgroups] = useState<Record<string, boolean>>({});

  // Reset expansions cleanly when switching systems
  useEffect(() => {
    const firstRegion = system.regionOrder[0]?.key;
    const initReg: Record<string, boolean> = {};
    for (const r of system.regionOrder) {
      initReg[r.key] = system.structures.length <= 60 || r.key === firstRegion;
    }
    setExpandedRegions(initReg);
    setExpandedSubgroups({});
    setFilterQuery('');
    setChip('todos');
  }, [system.id, system.regionOrder, system.structures.length]);

  const filtered = useMemo(() => {
    let list = system.structures;
    if (chip === 'favoritos') list = list.filter((s) => progressMap[s.id]?.bookmarked);
    else if (chip === 'dominados') list = list.filter((s) => progressMap[s.id]?.status === 'mastered');
    else if (chip !== 'todos') list = list.filter((s) => s.divisionLabel === chip);
    return searchStructures(filterQuery, list);
  }, [system.structures, chip, filterQuery, progressMap]);

  const grouped = useMemo(() => {
    const out: Record<string, Record<string, AnatomyStructure[]>> = {};
    for (const s of filtered) {
      if (!out[s.regionKey]) out[s.regionKey] = {};
      if (!out[s.regionKey][s.subgroup]) out[s.regionKey][s.subgroup] = [];
      out[s.regionKey][s.subgroup].push(s);
    }
    return out;
  }, [filtered]);

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
        <div className="min-w-0">
          <h2 className="font-display truncate text-[20px] leading-none text-[var(--text-primary)]">
            {system.shortName}
          </h2>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
            {filtered.length} de {system.structures.length} estructuras
          </p>
        </div>
        <div className="flex items-center gap-1">
          {hiddenIds.size > 0 && (
            <button
              type="button"
              onClick={onRestoreAllVisibility}
              className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Todo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] lg:hidden"
            aria-label="Cerrar índice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-2.5 border-b border-[var(--border-subtle)] px-3.5 py-3">
        <div className="relative">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder={`Filtrar en ${system.shortName.toLowerCase()}…`}
            className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]/50 focus:bg-[var(--bg-elevated)] focus:outline-none lg:h-8"
          />
        </div>
        <div className="no-scrollbar flex gap-1 overflow-x-auto pb-0.5">
          {[
            { id: 'todos', label: 'Todos' },
            ...system.divisionFilters,
            { id: 'favoritos', label: 'Favoritos' },
            { id: 'dominados', label: 'Dominados' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setChip(c.id)}
              className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                chip === c.id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tree */}
      <div className="custom-scroll flex-1 overflow-y-auto px-2.5 py-2.5">
        {filtered.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              No hay estructuras con este filtro.
            </p>
          </div>
        ) : (
          system.regionOrder.map((reg) => {
            const subgroups = grouped[reg.key];
            if (!subgroups) return null;
            const sgNames = Object.keys(subgroups);
            if (sgNames.length === 0) return null;
            const regionItems = system.structures.filter((s) => s.regionKey === reg.key);
            const regionIds = regionItems.map((s) => s.id);
            const regionHidden = regionIds.length > 0 && regionIds.every((id) => hiddenIds.has(id));
            const isOpen = filterQuery.trim().length > 0 || chip !== 'todos' || Boolean(expandedRegions[reg.key]);
            const mastered = regionItems.filter((s) => progressMap[s.id]?.status === 'mastered').length;

            return (
              <div key={reg.key} className="mb-1.5">
                <div className="flex items-center gap-1 rounded-xl px-2 py-2 transition hover:bg-[var(--bg-subtle)] lg:py-1.5">
                  <button
                    type="button"
                    onClick={() => setExpandedRegions((prev) => ({ ...prev, [reg.key]: !isOpen }))}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                  >
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    )}
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: reg.color }} />
                    <span className="truncate text-xs font-semibold text-[var(--text-primary)]">{reg.label}</span>
                  </button>
                  <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
                    {mastered > 0 ? `${mastered}/` : ''}
                    {regionIds.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleHideIds(regionIds, !regionHidden)}
                    className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    title={regionHidden ? 'Mostrar región' : 'Ocultar región'}
                  >
                    {regionHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {isOpen && (
                  <div className="ml-3.5 mt-0.5 border-l border-[var(--border-subtle)] pl-2">
                    {sgNames.map((sg) => {
                      const items = subgroups[sg];
                      const sgIds = items.map((s) => s.id);
                      const sgHidden = sgIds.every((id) => hiddenIds.has(id));
                      const sgOpen =
                        filterQuery.trim().length > 0 ||
                        chip !== 'todos' ||
                        system.structures.length <= 60 ||
                        Boolean(expandedSubgroups[sg]);
                      return (
                        <div key={sg} className="my-0.5">
                          <div className="flex items-center gap-1 rounded-lg px-1.5 py-1.5 hover:bg-[var(--bg-subtle)]/70 lg:py-1">
                            <button
                              type="button"
                              onClick={() => setExpandedSubgroups((prev) => ({ ...prev, [sg]: !sgOpen }))}
                              className="flex min-w-0 flex-1 items-center gap-1 text-left"
                            >
                              {sgOpen ? (
                                <ChevronDown className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                              ) : (
                                <ChevronRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                              )}
                              <span className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                                {sg}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleHideIds(sgIds, !sgHidden)}
                              className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              title={sgHidden ? 'Mostrar grupo' : 'Ocultar grupo'}
                            >
                              {sgHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                          </div>

                          {sgOpen && (
                            <div className="ml-1.5 space-y-0.5 py-0.5">
                              {items.map((item) => {
                                const isSel = item.id === selectedId;
                                const isHidden = hiddenIds.has(item.id);
                                const prog = progressMap[item.id];
                                return (
                                  <div
                                    key={item.id}
                                    className={`flex items-center gap-1 rounded-xl px-2 py-2 transition lg:py-1.5 ${
                                      isSel
                                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/25'
                                        : 'hover:bg-[var(--bg-subtle)]/80'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onSelect(item.id);
                                        onCloseMobile();
                                      }}
                                      className={`flex min-w-0 flex-1 items-center gap-1.5 text-left ${
                                        isHidden ? 'opacity-45 line-through' : ''
                                      }`}
                                    >
                                      <span
                                        className={`truncate text-xs lg:text-[11px] ${
                                          isSel ? 'font-semibold' : 'text-[var(--text-primary)]'
                                        }`}
                                      >
                                        {item.spanishName}
                                      </span>
                                    </button>
                                    {prog?.status === 'mastered' && (
                                      <CheckCircle2 className="h-3 w-3 shrink-0 text-[var(--accent-emerald)]" />
                                    )}
                                    {prog?.bookmarked && (
                                      <Bookmark className="h-3 w-3 shrink-0 fill-[var(--accent-gold)] text-[var(--accent-gold)]" />
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => onToggleHideIds([item.id], !isHidden)}
                                      className="rounded p-1 text-[var(--text-muted)] opacity-70 hover:opacity-100 lg:p-0.5"
                                      title={isHidden ? 'Mostrar pieza' : 'Ocultar pieza'}
                                    >
                                      {isHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Laptop/Desktop floating glass island */}
      <aside
        className={`cupertino-glass transition-spring absolute bottom-20 left-3.5 top-[76px] z-20 hidden w-[252px] overflow-hidden rounded-[22px] lg:block xl:w-[276px] ${
          desktopVisible ? 'translate-x-0 opacity-100' : 'pointer-events-none -translate-x-[310px] opacity-0'
        }`}
      >
        {content}
      </aside>

      {/* Phone/Tablet floating slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex p-2.5 lg:hidden">
          <div className="animate-fade-soft fixed inset-0 bg-black/30 backdrop-blur-[2px]" onClick={onCloseMobile} />
          <div className="animate-glass-pop cupertino-glass-strong relative z-10 h-full w-80 max-w-[86vw] overflow-hidden rounded-[24px]">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
