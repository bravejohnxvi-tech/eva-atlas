import React, { useMemo, useState } from 'react';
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
import { BONES, BONES_BY_REGION, REGION_ORDER, getRegionColorHex, searchBones } from '../data/skeletal/bones';
import { REGION_LABELS, type BoneRecord, type BoneRegion } from '../data/skeletal/types';
import { useProgress } from '../context/ProgressContext';

interface AnatomyTreeSidebarProps {
  selectedBoneId: string | null;
  hiddenIds: Set<string>;
  onSelectBone: (boneId: string) => void;
  onToggleHideIds: (ids: string[], hide: boolean) => void;
  onRestoreAllVisibility: () => void;
  desktopVisible: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

type FilterChip = 'todos' | 'axial' | 'apendicular' | 'favoritos' | 'dominados';

export const AnatomyTreeSidebar: React.FC<AnatomyTreeSidebarProps> = ({
  selectedBoneId,
  hiddenIds,
  onSelectBone,
  onToggleHideIds,
  onRestoreAllVisibility,
  desktopVisible,
  mobileOpen,
  onCloseMobile,
}) => {
  const { progressMap } = useProgress();
  const [filterQuery, setFilterQuery] = useState('');
  const [chip, setChip] = useState<FilterChip>('todos');
  const [expandedRegions, setExpandedRegions] = useState<Record<string, boolean>>({
    craneo: true,
    columna: false,
    torax: false,
    'miembro-superior': false,
    'pelvis-miembro-inferior': false,
  });
  const [expandedSubgroups, setExpandedSubgroups] = useState<Record<string, boolean>>({
    Neurocráneo: true,
  });

  const filteredBones = useMemo(() => {
    let list = BONES;
    if (chip === 'axial') list = list.filter((b) => b.division === 'axial');
    else if (chip === 'apendicular') list = list.filter((b) => b.division === 'apendicular');
    else if (chip === 'favoritos') list = list.filter((b) => progressMap[b.id]?.bookmarked);
    else if (chip === 'dominados') list = list.filter((b) => progressMap[b.id]?.status === 'mastered');
    return searchBones(filterQuery, list);
  }, [chip, filterQuery, progressMap]);

  const grouped = useMemo(() => {
    const out: Record<BoneRegion, Record<string, BoneRecord[]>> = {
      craneo: {},
      columna: {},
      torax: {},
      'miembro-superior': {},
      'pelvis-miembro-inferior': {},
    };
    for (const b of filteredBones) {
      if (!out[b.region][b.subgroup]) out[b.region][b.subgroup] = [];
      out[b.region][b.subgroup].push(b);
    }
    return out;
  }, [filteredBones]);

  const isRegionHidden = (region: BoneRegion) => {
    const ids = BONES_BY_REGION[region].map((b) => b.id);
    return ids.length > 0 && ids.every((id) => hiddenIds.has(id));
  };

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
        <div>
          <h2 className="font-display text-[20px] leading-none text-[var(--text-primary)]">
            Índice Anatómico
          </h2>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
            {filteredBones.length} de {BONES.length} estructuras
          </p>
        </div>
        <div className="flex items-center gap-1">
          {hiddenIds.size > 0 && (
            <button
              type="button"
              onClick={onRestoreAllVisibility}
              className="flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent)] transition hover:brightness-105"
              title="Mostrar todas las estructuras"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Mostrar</span>
            </button>
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] lg:hidden"
            aria-label="Cerrar índice"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter input & chips */}
      <div className="space-y-2.5 border-b border-[var(--border-subtle)] px-3.5 py-3">
        <div className="relative">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filtrar estructuras…"
            className="h-8 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition focus:border-[var(--accent)]/50 focus:bg-[var(--bg-elevated)] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {(
            [
              ['todos', 'Todos'],
              ['axial', 'Axial'],
              ['apendicular', 'Apendicular'],
              ['favoritos', 'Favoritos'],
              ['dominados', 'Dominados'],
            ] as [FilterChip, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setChip(id)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                chip === id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tree list */}
      <div className="custom-scroll flex-1 overflow-y-auto px-2.5 py-2.5">
        {filteredBones.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              No hay estructuras con este filtro.
            </p>
            {(chip === 'favoritos' || chip === 'dominados') && (
              <p className="mt-1.5 text-[11px] text-[var(--text-muted)]">
                Marca huesos desde su ficha para verlos aquí.
              </p>
            )}
          </div>
        ) : (
          REGION_ORDER.map((region) => {
            const subgroups = grouped[region];
            const sgNames = Object.keys(subgroups);
            if (sgNames.length === 0) return null;
            const regionIds = BONES_BY_REGION[region].map((b) => b.id);
            const regionHidden = isRegionHidden(region);
            const isOpen = filterQuery.trim().length > 0 || chip !== 'todos' || Boolean(expandedRegions[region]);
            const masteredInRegion = BONES_BY_REGION[region].filter(
              (b) => progressMap[b.id]?.status === 'mastered'
            ).length;

            return (
              <div key={region} className="mb-1.5">
                <div className="group flex items-center gap-1 rounded-xl px-2 py-1.5 transition hover:bg-[var(--bg-subtle)]">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedRegions((prev) => ({ ...prev, [region]: !isOpen }))
                    }
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                  >
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    )}
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: getRegionColorHex(region) }}
                    />
                    <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {REGION_LABELS[region]}
                    </span>
                  </button>
                  <span className="font-mono-code text-[10px] text-[var(--text-muted)]">
                    {masteredInRegion > 0 ? `${masteredInRegion}/` : ''}
                    {regionIds.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleHideIds(regionIds, !regionHidden)}
                    className="rounded-lg p-1 text-[var(--text-muted)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    title={regionHidden ? 'Mostrar región' : 'Ocultar región'}
                  >
                    {regionHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {isOpen && (
                  <div className="ml-3.5 mt-0.5 border-l border-[var(--border-subtle)] pl-2">
                    {sgNames.map((sg) => {
                      const bones = subgroups[sg];
                      const sgIds = bones.map((b) => b.id);
                      const sgHidden = sgIds.every((id) => hiddenIds.has(id));
                      const sgOpen =
                        filterQuery.trim().length > 0 || chip !== 'todos' || Boolean(expandedSubgroups[sg]);
                      return (
                        <div key={sg} className="my-0.5">
                          <div className="flex items-center gap-1 rounded-lg px-1.5 py-1 transition hover:bg-[var(--bg-subtle)]/70">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSubgroups((prev) => ({ ...prev, [sg]: !sgOpen }))
                              }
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
                            <div className="ml-2 space-y-0.5 py-0.5">
                              {bones.map((bone) => {
                                const isSel = bone.id === selectedBoneId;
                                const isHidden = hiddenIds.has(bone.id);
                                const prog = progressMap[bone.id];
                                return (
                                  <div
                                    key={bone.id}
                                    className={`flex items-center gap-1 rounded-xl px-2 py-1.5 transition ${
                                      isSel
                                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] ring-1 ring-[var(--accent)]/25'
                                        : 'hover:bg-[var(--bg-subtle)]/80'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onSelectBone(bone.id);
                                        onCloseMobile();
                                      }}
                                      className={`flex min-w-0 flex-1 items-center gap-1.5 text-left ${
                                        isHidden ? 'opacity-45 line-through' : ''
                                      }`}
                                    >
                                      <span
                                        className={`truncate text-[11px] ${
                                          isSel ? 'font-semibold' : 'text-[var(--text-primary)]'
                                        }`}
                                      >
                                        {bone.spanishName}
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
                                      onClick={() => onToggleHideIds([bone.id], !isHidden)}
                                      className="rounded p-0.5 text-[var(--text-muted)] opacity-65 hover:opacity-100"
                                      title={isHidden ? 'Mostrar pieza' : 'Ocultar pieza'}
                                    >
                                      {isHidden ? (
                                        <EyeOff className="h-3 w-3" />
                                      ) : (
                                        <Eye className="h-3 w-3" />
                                      )}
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
      {/* Desktop floating glass island */}
      <aside
        className={`cupertino-glass transition-spring absolute bottom-20 left-3.5 top-[78px] z-20 hidden w-[276px] overflow-hidden rounded-[22px] lg:block ${
          desktopVisible
            ? 'translate-x-0 opacity-100'
            : 'pointer-events-none -translate-x-[310px] opacity-0'
        }`}
      >
        {content}
      </aside>

      {/* Mobile floating slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex p-2.5 lg:hidden">
          <div
            className="animate-fade-soft fixed inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="animate-glass-pop cupertino-glass-strong relative z-10 h-full w-80 max-w-[86vw] overflow-hidden rounded-[24px]">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
