import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ANNUAL_PROGRAM_2026_2027,
  AnnualProgramEntry,
  OFFICIAL_PROGRAM_PDF_URL,
  PROGRAM_MONTHS,
  TargetCategory,
} from '../data/annualProgram2026';
import { trLower } from '../lib/formatters';

interface AnnualProgramViewProps {
  completedIds: Set<string>;
  onToggleItem: (id: string) => void;
  onResetDefaults: () => void;
}

const WEEK_START = '2026-12-21';
const WEEK_END = '2026-12-25';

const TARGET_FILTERS: { id: 'all' | TargetCategory; label: string }[] = [
  { id: 'all', label: 'Tüm hedefler' },
  { id: 'genel', label: 'Genel · Selamlaşma' },
  { id: 'yerel', label: 'Yerel · Sınır Koyma' },
  { id: 'ozel', label: 'Özel hedef' },
  { id: 'disi', label: 'Hedef dışı' },
];

function getTargetBadgeClass(category: TargetCategory): string {
  switch (category) {
    case 'genel':
      return 'bg-light-tertiary-container text-light-on-tertiary-container';
    case 'yerel':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'ozel':
      return 'bg-light-primary-container/15 text-light-primary';
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

function isThisWeek(item: AnnualProgramEntry): boolean {
  return item.startDate <= WEEK_END && item.endDate >= WEEK_START;
}

export function AnnualProgramView({
  completedIds,
  onToggleItem,
  onResetDefaults,
}: AnnualProgramViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedTarget, setSelectedTarget] = useState<'all' | TargetCategory>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const totalCount = ANNUAL_PROGRAM_2026_2027.length;
  const completedCount = useMemo(
    () => ANNUAL_PROGRAM_2026_2027.filter((item) => completedIds.has(item.id)).length,
    [completedIds]
  );
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const thisWeekCount = useMemo(
    () => ANNUAL_PROGRAM_2026_2027.filter(isThisWeek).length,
    []
  );
  const targetFocusedCount = useMemo(
    () => ANNUAL_PROGRAM_2026_2027.filter((item) => item.targetCategory !== 'disi').length,
    []
  );

  const filteredItems = useMemo(() => {
    const q = trLower(searchQuery.trim());
    return ANNUAL_PROGRAM_2026_2027.filter((item) => {
      if (selectedMonth !== 'all' && item.month !== selectedMonth) return false;
      if (selectedTarget !== 'all' && item.targetCategory !== selectedTarget) return false;
      if (!q) return true;
      return trLower(
        `${item.title} ${item.code} ${item.activityType} ${item.target} ${item.classesSummary} ${item.classesDetail} ${item.monthLabel} ${item.dateRangeLabel}`
      ).includes(q);
    });
  }, [searchQuery, selectedMonth, selectedTarget]);

  const monthGroups = useMemo(() => {
    const groups: {
      month: string;
      monthLabel: string;
      items: AnnualProgramEntry[];
      totalInMonth: number;
      completedInMonth: number;
    }[] = [];

    for (const item of filteredItems) {
      let group = groups.find((g) => g.month === item.month);
      if (!group) {
        const allInMonth = ANNUAL_PROGRAM_2026_2027.filter((e) => e.month === item.month);
        group = {
          month: item.month,
          monthLabel: item.monthLabel,
          items: [],
          totalInMonth: allInMonth.length,
          completedInMonth: allInMonth.filter((e) => completedIds.has(e.id)).length,
        };
        groups.push(group);
      }
      group.items.push(item);
    }
    return groups;
  }, [filteredItems, completedIds]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedMonth('all');
    setSelectedTarget('all');
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedMonth !== 'all' || selectedTarget !== 'all';

  return (
    <div className="flex flex-col min-w-0">
      {/* Top Sticky Header & Filters */}
      <header className="sticky top-0 z-10 bg-light-surface border-b border-light-outline-variant px-page-margin lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-headline-lg font-semibold text-light-on-surface">
              2026–2027 Yıllık Rehberlik Programı
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              Veliköy OSB MTAL · Resmi RPD çalışma takvimi ({totalCount} çalışma)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm w-full lg:w-auto">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center flex-1 lg:w-[300px] bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors"
            >
              <Search
                className="w-5 h-5 text-light-on-surface-variant mr-gutter-sm shrink-0"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Yıllık planda çalışma ara"
                placeholder="Çalışma, kod, hedef veya sınıf ara..."
                className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
              />
            </form>

            <a
              href={OFFICIAL_PROGRAM_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors shrink-0 whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md font-semibold">PDF&apos;i aç</span>
            </a>
          </div>
        </div>

        {/* Month Filter Row */}
        <div
          role="group"
          aria-label="Ay filtreleri"
          className="flex items-center gap-gutter-xs overflow-x-auto pb-0.5"
        >
          {PROGRAM_MONTHS.map((m) => {
            const selected = selectedMonth === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedMonth(m.id)}
                className={`shrink-0 inline-flex items-center px-gutter-md py-gutter-xs rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-label-sm font-semibold">{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Target Filter Row */}
        <div
          role="group"
          aria-label="Hedef filtreleri"
          className="flex flex-wrap items-center justify-between gap-gutter-sm"
        >
          <div className="flex flex-wrap items-center gap-gutter-xs">
            {TARGET_FILTERS.map((tf) => {
              const selected = selectedTarget === tf.id;
              return (
                <button
                  key={tf.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedTarget(tf.id)}
                  className={`shrink-0 inline-flex items-center px-gutter-md py-gutter-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span className="font-label text-label-sm">{tf.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Varsayılan işaretlemeye dön</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-page-margin lg:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-xl">
        {/* 4-Column KPI Summary Row */}
        <section
          aria-label="Program özeti"
          className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Toplam çalışma
            </span>
            <span className="font-headline text-headline-lg font-bold text-light-on-surface tabular-nums">
              {totalCount}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Eylül 2026 – Haziran 2027
            </span>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Tamamlanan
              </span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                %{progressPercent}
              </span>
            </div>
            <span className="font-headline text-headline-lg font-bold text-light-primary tabular-nums">
              {completedCount}
            </span>
            <div className="w-full h-1.5 rounded-full bg-light-surface-container overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Bu hafta (21–25 Ara)
            </span>
            <span className="font-headline text-headline-lg font-bold text-light-secondary tabular-nums">
              {thisWeekCount}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Planlı aktif çalışma
            </span>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Hedef odaklı
            </span>
            <span className="font-headline text-headline-lg font-bold text-light-tertiary tabular-nums">
              {targetFocusedCount}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Genel, yerel ve özel hedef
            </span>
          </div>
        </section>

        {/* Chronological Monthly Sections */}
        {monthGroups.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg py-gutter-xl px-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
            <Sparkles className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
            <p className="font-title text-title-md font-semibold text-light-on-surface">
              Eşleşen çalışma bulunamadı
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Arama terimini değiştirmeyi veya ay ve hedef filtrelerini temizlemeyi deneyin.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Filtreleri temizle
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-xl">
            {monthGroups.map((group) => (
              <section key={group.month} className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-xs">
                  <h2 className="font-headline text-headline-md font-semibold text-light-on-surface">
                    {group.monthLabel}
                  </h2>
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">
                    {group.completedInMonth} / {group.totalInMonth}
                  </span>
                </div>

                <ul className="flex flex-col gap-gutter-sm">
                  {group.items.map((item) => {
                    const done = completedIds.has(item.id);
                    const expanded = expandedIds.has(item.id);
                    const currentWeek = isThisWeek(item);
                    const showExpandable = item.classesDetail !== item.classesSummary;

                    return (
                      <li
                        key={item.id}
                        className={`bg-light-surface-container-lowest border rounded-lg p-gutter-md lg:px-gutter-lg transition-colors ${
                          currentWeek && !done
                            ? 'border-light-primary ring-1 ring-light-primary/20'
                            : 'border-light-outline-variant'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-gutter-md">
                          <div className="flex items-start gap-gutter-md min-w-0 flex-1">
                            <button
                              type="button"
                              aria-pressed={done}
                              aria-label={
                                done
                                  ? `${item.title} tamamlanmadı olarak işaretle`
                                  : `${item.title} tamamlandı olarak işaretle`
                              }
                              onClick={() => onToggleItem(item.id)}
                              className="mt-0.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full"
                            >
                              {done ? (
                                <CheckCircle2
                                  className="w-5 h-5 text-light-primary"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle
                                  className="w-5 h-5 text-light-outline hover:text-light-primary transition-colors"
                                  aria-hidden="true"
                                />
                              )}
                            </button>

                            <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-gutter-xs">
                                <span
                                  className={`font-title text-title-md font-semibold ${
                                    done
                                      ? 'text-light-on-surface-variant line-through'
                                      : 'text-light-on-surface'
                                  }`}
                                >
                                  {item.title}
                                </span>
                                {currentWeek && (
                                  <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm font-semibold">
                                    Bu hafta
                                  </span>
                                )}
                              </div>

                              <p className="font-body text-body-sm text-light-on-surface-variant">
                                <span className="font-mono text-mono-md text-light-on-surface">
                                  {item.code}
                                </span>
                                <span className="mx-1.5">·</span>
                                <span>{item.activityType}</span>
                              </p>

                              <div className="flex flex-wrap items-center gap-gutter-sm pt-0.5">
                                {item.targetCategory !== 'disi' ? (
                                  <span
                                    className={`inline-flex items-center px-gutter-sm py-0.5 rounded-full font-label text-label-sm font-medium ${getTargetBadgeClass(
                                      item.targetCategory
                                    )}`}
                                  >
                                    {item.target}
                                  </span>
                                ) : (
                                  <span className="font-label text-label-sm text-light-on-surface-variant">
                                    Hedef dışı
                                  </span>
                                )}

                                <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">
                                  <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>{item.classesSummary}</span>
                                </span>

                                {showExpandable && (
                                  <button
                                    type="button"
                                    onClick={() => toggleExpand(item.id)}
                                    aria-expanded={expanded}
                                    className="inline-flex items-center gap-0.5 font-label text-label-sm font-semibold text-light-primary hover:underline cursor-pointer"
                                  >
                                    <span>{expanded ? 'Şubeleri gizle' : 'Şubeleri gör'}</span>
                                    {expanded ? (
                                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                    ) : (
                                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                    )}
                                  </button>
                                )}
                              </div>

                              {expanded && (
                                <p className="mt-gutter-xs rounded-md bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">
                                  {item.classesDetail}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span
                              className={`font-mono text-mono-md tabular-nums whitespace-nowrap ${
                                currentWeek && !done
                                  ? 'text-light-primary font-semibold'
                                  : 'text-light-on-surface-variant'
                              }`}
                            >
                              {item.dateRangeLabel}
                            </span>
                            {done && (
                              <span className="font-label text-label-sm text-light-primary">
                                Tamamlandı
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
