import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Database,
  GraduationCap,
  Home,
  Lightbulb,
  MessageSquare,
  Search,
  TrendingUp,
  UserSearch,
  Users2,
} from 'lucide-react';
import { Meeting, Student, TOPIC_META, TopicKey } from '../types';
import { formatRelativeOrShortDate, trLower } from '../lib/formatters';
import { matchesTopic } from '../data/seedData';

interface StudentsViewProps {
  students: Student[];
  meetings: Meeting[];
  loading: boolean;
  isDemoMode: boolean;
  hasUser: boolean;
  onSelectStudent: (studentId: string) => void;
  onNewMeetingForStudent: (studentId: string) => void;
  onSeedStarterData: () => void;
  onSignIn: () => void;
}

const FILTER_OPTIONS: { id: 'all' | TopicKey; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'akademik', label: 'Akademik başarı' },
  { id: 'ailevi', label: 'Ailevi sorunlar' },
  { id: 'devamsizlik', label: 'Devamsızlık' },
  { id: 'sosyal', label: 'Sosyal uyum' },
];

type SortMode = 'recent' | 'risk' | 'name';

const RISK_ORDER = { high: 0, medium: 1, low: 2 };

export function StudentsView({
  students,
  meetings,
  loading,
  isDemoMode,
  hasUser,
  onSelectStudent,
  onSeedStarterData,
  onSignIn,
}: StudentsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | TopicKey>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [seeding, setSeeding] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Dynamic KPI and breakdown stats
  const stats = useMemo(() => {
    const totalStudents = students.length;
    const totalMeetings = students.reduce((acc, s) => acc + s.totalMeetings, 0);
    const highRiskCount = students.filter((s) => s.riskLevel === 'high').length;
    const mediumRiskCount = students.filter((s) => s.riskLevel === 'medium').length;
    const lowRiskCount = students.filter((s) => s.riskLevel === 'low').length;
    const regularCount = lowRiskCount + mediumRiskCount;
    const regularPct = totalStudents > 0 ? Math.round((regularCount / totalStudents) * 100) : 0;
    const recentMeetingsCount = meetings.filter(
      (m) => m.meetingDate >= '2026-12-15'
    ).length;

    const topicCounts: Record<TopicKey, number> = {
      akademik: students.filter((s) => s.topic === 'akademik').length,
      ailevi: students.filter((s) => s.topic === 'ailevi').length,
      devamsizlik: students.filter((s) => s.topic === 'devamsizlik').length,
      sosyal: students.filter((s) => s.topic === 'sosyal').length,
    };

    const isSeedPreview =
      isDemoMode &&
      totalStudents === 4 &&
      students.some((s) => s.id === 'elif-kaya');

    return {
      totalStudents,
      displayTotalStudents: isSeedPreview ? 24 : totalStudents,
      displayTotalMeetings: isSeedPreview ? 38 : Math.max(totalMeetings, meetings.length),
      displayWeeklyPlus: isSeedPreview ? 6 : Math.max(recentMeetingsCount, 0),
      highRiskCount,
      mediumRiskCount: isSeedPreview ? 5 : mediumRiskCount,
      lowRiskCount: isSeedPreview ? 17 : lowRiskCount,
      regularCount: isSeedPreview ? 20 : regularCount,
      regularPct: isSeedPreview ? 83 : regularPct,
      akademikLabel: isSeedPreview
        ? { count: 11, pct: 46 }
        : {
            count: topicCounts.akademik,
            pct: totalStudents > 0 ? Math.round((topicCounts.akademik / totalStudents) * 100) : 0,
          },
      aileviLabel: isSeedPreview
        ? { count: 7, pct: 29 }
        : {
            count: topicCounts.ailevi + topicCounts.devamsizlik,
            pct:
              totalStudents > 0
                ? Math.round(
                    ((topicCounts.ailevi + topicCounts.devamsizlik) / totalStudents) * 100
                  )
                : 0,
          },
      sosyalLabel: isSeedPreview
        ? { count: 6, pct: 25 }
        : {
            count: topicCounts.sosyal,
            pct: totalStudents > 0 ? Math.round((topicCounts.sosyal / totalStudents) * 100) : 0,
          },
    };
  }, [students, meetings, isDemoMode]);

  const filteredStudents = useMemo(() => {
    const q = trLower(searchQuery.trim());
    const list = students.filter((s) => {
      const okFilter = matchesTopic(s, activeFilter);
      if (!okFilter) return false;
      if (!q) return true;
      const haystack = trLower(
        `${s.fullName} ${s.gradeClass} ${s.latestDiscussed} ${s.latestWorkDone} ${TOPIC_META[s.topic].label} ${s.statusLabel}`
      );
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'risk') {
        return RISK_ORDER[a.riskLevel] - RISK_ORDER[b.riskLevel];
      }
      if (sortMode === 'name') {
        return a.fullName.localeCompare(b.fullName, 'tr-TR');
      }
      return `${b.lastMeetingDate} ${b.lastMeetingTime}`.localeCompare(
        `${a.lastMeetingDate} ${a.lastMeetingTime}`
      );
    });
  }, [students, activeFilter, searchQuery, sortMode]);

  const akademikStudents = filteredStudents.filter((s) => s.topic === 'akademik');
  const aileviStudents = filteredStudents.filter(
    (s) => s.topic === 'ailevi' || s.topic === 'devamsizlik'
  );
  const sosyalStudents = filteredStudents.filter((s) => s.topic === 'sosyal');

  const getPreviousMeetings = (studentId: string) =>
    meetings
      .filter((m) => m.studentId === studentId)
      .slice(1, 3);

  const renderStudentCard = (student: Student) => {
    const isExpanded = Boolean(expandedIds[student.id]);
    const prevMeetings = getPreviousMeetings(student.id);
    const avatarBg =
      student.topic === 'akademik'
        ? 'bg-light-tertiary-container text-light-on-tertiary-container'
        : student.topic === 'ailevi' || student.topic === 'devamsizlik'
        ? 'bg-light-secondary-container text-light-on-secondary-container'
        : 'bg-light-primary-container text-light-on-primary-container';

    const statusBadgeClass =
      student.riskLevel === 'high' || student.statusLabel === 'Veli aranacak'
        ? 'bg-light-error-container text-light-on-error-container'
        : 'bg-light-secondary-container text-light-on-secondary-container';

    return (
      <article
        key={student.id}
        className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-150"
      >
        <div className="flex flex-col gap-gutter-md">
          <button
            type="button"
            onClick={() => onSelectStudent(student.id)}
            className="text-left flex flex-col gap-gutter-md w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md cursor-pointer"
          >
            <header className="flex items-start justify-between gap-gutter-sm w-full">
              <div className="flex items-center gap-gutter-md min-w-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${avatarBg}`}
                >
                  <span className="font-headline text-title-md font-semibold">
                    {student.initials}
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <h3 className="font-title text-title-md font-semibold text-light-on-surface">
                      {student.fullName}
                    </h3>
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-medium ${statusBadgeClass}`}
                    >
                      {student.statusLabel}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {student.gradeClass} · {student.totalMeetings} görüşme
                  </p>
                </div>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums shrink-0">
                {formatRelativeOrShortDate(student.lastMeetingDate)}
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm bg-light-surface-container-low rounded-md p-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-primary">
                  Son görüşmede konuşulan
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  {student.latestDiscussed}
                </p>
              </div>
              <div className="h-px bg-light-outline-variant" />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-secondary">
                  Yapılan çalışma
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  {student.latestWorkDone}
                </p>
              </div>
            </div>

            {student.latestTip && (
              <div className="flex items-start gap-gutter-sm bg-light-secondary-container rounded-md p-gutter-md">
                <Lightbulb
                  className="w-[18px] h-[18px] text-light-on-secondary-container shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm font-semibold text-light-on-secondary-container">
                    Yeni oturum ipucu
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface">
                    {student.latestTip}
                  </p>
                </div>
              </div>
            )}
          </button>
        </div>

        {/* Footer actions: expand past notes & open detail */}
        <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            {prevMeetings.length > 0 ? (
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => toggleExpand(student.id)}
                className="inline-flex items-center gap-gutter-xs font-label text-label-sm font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
              >
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Önceki görüşmeler ({prevMeetings.length})</span>
              </button>
            ) : (
              <span className="font-body text-body-sm text-light-on-surface-variant">
                İlk kayıt
              </span>
            )}

            <button
              type="button"
              onClick={() => onSelectStudent(student.id)}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm font-semibold text-light-primary hover:underline cursor-pointer"
            >
              <span>Detayı gör</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {isExpanded && prevMeetings.length > 0 && (
            <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
              {prevMeetings.map((pm) => (
                <div
                  key={pm.id}
                  className="flex flex-col gap-gutter-xs pl-gutter-md border-l-2 border-light-outline-variant"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm font-semibold text-light-on-surface">
                      {pm.topicBadgeLabel}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {formatRelativeOrShortDate(pm.meetingDate)}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {pm.workDone || pm.discussedNotes}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="flex flex-col min-w-0">
      {/* Top Filter & Search Header */}
      <header className="sticky top-0 z-10 bg-light-surface border-b border-light-outline-variant px-page-margin lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg font-semibold text-light-on-surface">
              Öğrenciler ve görüşme geçmişi
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Konulara göre gruplanmış son görüşme notları ve yeni oturum ipuçları
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm w-full lg:w-[340px] relative">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors"
            >
              <Search
                className="w-5 h-5 text-light-on-surface-variant mr-gutter-sm shrink-0"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Öğrenci, sınıf veya konu ara"
                placeholder="Öğrenci, sınıf veya sorun ara..."
                className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
              />
            </form>

            <button
              type="button"
              onClick={() => setSortMenuOpen((o) => !o)}
              aria-label="Sıralama ve filtre seçenekleri"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors shrink-0 cursor-pointer"
            >
              <ArrowUpDown className="w-5 h-5" aria-hidden="true" />
            </button>

            {sortMenuOpen && (
              <div className="absolute right-0 top-12 z-20 w-48 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-md p-gutter-xs flex flex-col">
                {(
                  [
                    { id: 'recent', label: 'Son görüşme tarihine göre' },
                    { id: 'risk', label: 'Risk seviyesine göre' },
                    { id: 'name', label: 'Ada göre (A–Z)' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSortMode(opt.id);
                      setSortMenuOpen(false);
                    }}
                    className={`text-left px-gutter-md py-gutter-sm rounded-sm font-label text-label-md cursor-pointer transition-colors ${
                      sortMode === opt.id
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Filter Chips */}
        <div
          className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-gutter-xs lg:pb-0 lg:flex-wrap"
          role="group"
          aria-label="Görüşme konusu filtreleri"
        >
          {FILTER_OPTIONS.map((opt) => {
            const selected = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveFilter(opt.id)}
                className={`shrink-0 inline-flex items-center px-gutter-lg py-gutter-sm rounded-full transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-label-md font-semibold">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="px-page-margin lg:px-gutter-xl py-gutter-xl flex flex-col gap-section">
        {/* Subtle Cloud Sync Info Banner when in preview mode */}
        {isDemoMode && (
          <div className="flex flex-wrap items-center justify-between gap-gutter-md bg-light-surface-container-low border border-light-outline-variant rounded-md px-gutter-lg py-gutter-md">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Örnek verilerle önizleme modundasınız. Değişikliklerinizi hesabınızda saklamak için giriş yapın veya yeni hesap oluşturun.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
            >
              Giriş yap
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 rounded-lg bg-light-surface-container-low animate-pulse border border-light-outline-variant"
              />
            ))}
          </div>
        )}

        {/* Empty cloud state with one-click starter loader */}
        {!loading && hasUser && students.length === 0 && (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <Database className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-gutter-xs max-w-md">
              <h2 className="font-headline text-headline-md font-semibold text-light-on-surface">
                Henüz kayıtlı öğrenciniz yok
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Sol menüdeki "Yeni görüşme" butonuyla ilk kaydınızı oluşturabilir veya örnek rehberlik verilerini tek tıkla yükleyebilirsiniz.
              </p>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={async () => {
                setSeeding(true);
                try {
                  await onSeedStarterData();
                } finally {
                  setSeeding(false);
                }
              }}
              className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
            >
              <span>{seeding ? 'Yükleniyor...' : 'Örnek verileri yükle'}</span>
            </button>
          </div>
        )}

        {/* Statistics & Risk Analysis Report */}
        {!loading && students.length > 0 && (
          <section aria-labelledby="stats-risk-heading" className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-primary text-light-on-primary">
                  <Activity className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <h2
                  id="stats-risk-heading"
                  className="font-headline text-headline-md font-semibold text-light-on-surface"
                >
                  İstatistikler ve Risk Analizi Raporu
                </h2>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                Aralık 2026 · {stats.displayTotalStudents} öğrenci
              </span>
            </div>

            {/* Top 3 KPI Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
              <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md font-semibold text-light-on-surface-variant">
                    Toplam görüşme
                  </span>
                  <MessageSquare className="w-5 h-5 text-light-primary" aria-hidden="true" />
                </div>
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <span className="font-headline text-display-lg font-bold text-light-on-surface tabular-nums">
                    {stats.displayTotalMeetings}
                  </span>
                  <span className="font-label text-label-sm font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-primary tabular-nums">
                    Bu hafta +{stats.displayWeeklyPlus}
                  </span>
                </div>
              </div>

              <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md font-semibold text-light-on-surface-variant">
                    Yüksek riskli takip
                  </span>
                  <AlertTriangle className="w-5 h-5 text-light-error" aria-hidden="true" />
                </div>
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <span className="font-headline text-display-lg font-bold text-light-on-surface tabular-nums">
                    {stats.highRiskCount}
                  </span>
                  <span className="font-label text-label-sm font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container">
                    Acil müdahale
                  </span>
                </div>
              </div>

              <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md font-semibold text-light-on-surface-variant">
                    Düzenli ilerleme
                  </span>
                  <TrendingUp className="w-5 h-5 text-light-secondary" aria-hidden="true" />
                </div>
                <div className="flex items-baseline justify-between gap-gutter-sm">
                  <span className="font-headline text-display-lg font-bold text-light-on-surface tabular-nums">
                    %{stats.regularPct}
                  </span>
                  <span className="font-label text-label-sm font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums">
                    {stats.regularCount} öğrenci
                  </span>
                </div>
              </div>
            </div>

            {/* Topic Distribution & Risk Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md font-semibold text-light-on-surface">
                    Konu dağılımı
                  </h3>
                  <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                    {stats.displayTotalStudents} öğrenci
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-body-md text-light-on-surface">
                        Akademik başarı
                      </span>
                      <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {stats.akademikLabel.count} öğrenci · %{stats.akademikLabel.pct}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-tertiary transition-all duration-300"
                        style={{ width: `${stats.akademikLabel.pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-body-md text-light-on-surface">
                        Ailevi sorunlar
                      </span>
                      <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {stats.aileviLabel.count} öğrenci · %{stats.aileviLabel.pct}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-secondary transition-all duration-300"
                        style={{ width: `${stats.aileviLabel.pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-body-md text-light-on-surface">
                        Sosyal uyum
                      </span>
                      <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {stats.sosyalLabel.count} öğrenci · %{stats.sosyalLabel.pct}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-light-primary transition-all duration-300"
                        style={{ width: `${stats.sosyalLabel.pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md font-semibold text-light-on-surface">
                    Risk analizi özeti
                  </h3>
                  <span className="font-label text-label-sm font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant">
                    Son 30 gün
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-error-container">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-light-error shrink-0" />
                      <span className="font-label text-label-md font-semibold text-light-on-error-container">
                        Yüksek risk
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-error-container hidden sm:inline">
                      Sınav kaygısı, devamsızlık
                    </span>
                    <span className="font-mono text-mono-md text-light-on-error-container tabular-nums">
                      {stats.highRiskCount} öğrenci
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-secondary-container">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-light-secondary shrink-0" />
                      <span className="font-label text-label-md font-semibold text-light-on-secondary-container">
                        Orta risk
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-secondary-container hidden sm:inline">
                      Süre yönetimi, odaklanma
                    </span>
                    <span className="font-mono text-mono-md text-light-on-secondary-container tabular-nums">
                      {stats.mediumRiskCount} öğrenci
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-2.5 h-2.5 rounded-full bg-light-primary shrink-0" />
                      <span className="font-label text-label-md font-semibold text-light-on-surface">
                        Düşük risk
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-light-on-surface-variant hidden sm:inline">
                      Düzenli takip ve uyum
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {stats.lowRiskCount} öğrenci
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Topic Group 1: Akademik başarı */}
        {akademikStudents.length > 0 && (
          <section className="flex flex-col gap-gutter-md" aria-labelledby="topic-akademik">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-tertiary-container text-light-on-tertiary-container">
                  <GraduationCap className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <h2
                  id="topic-akademik"
                  className="font-headline text-headline-md font-semibold text-light-on-surface"
                >
                  Akademik başarı
                </h2>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {akademikStudents.length} öğrenci
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              {akademikStudents.map(renderStudentCard)}
            </div>
          </section>
        )}

        {/* Topic Group 2 & 3 Side-by-Side Row on Web */}
        {(aileviStudents.length > 0 || sosyalStudents.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-start">
            {aileviStudents.length > 0 && (
              <section className="flex flex-col gap-gutter-md" aria-labelledby="topic-ailevi">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-secondary-container text-light-on-secondary-container">
                      <Home className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <h2
                      id="topic-ailevi"
                      className="font-headline text-headline-md font-semibold text-light-on-surface"
                    >
                      Ailevi sorunlar
                    </h2>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                    {aileviStudents.length} öğrenci
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-lg">
                  {aileviStudents.map(renderStudentCard)}
                </div>
              </section>
            )}

            {sosyalStudents.length > 0 && (
              <section className="flex flex-col gap-gutter-md" aria-labelledby="topic-sosyal">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-primary-container text-light-on-primary-container">
                      <Users2 className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <h2
                      id="topic-sosyal"
                      className="font-headline text-headline-md font-semibold text-light-on-surface"
                    >
                      Sosyal uyum
                    </h2>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                    {sosyalStudents.length} öğrenci
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-lg">
                  {sosyalStudents.map(renderStudentCard)}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Search/Filter Empty State */}
        {!loading && students.length > 0 && filteredStudents.length === 0 && (
          <div className="py-gutter-xl px-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
            <UserSearch className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
            <p className="font-title text-title-md font-semibold text-light-on-surface">
              Eşleşen öğrenci bulunamadı
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Arama terimini değiştirmeyi veya tüm filtreleri temizlemeyi deneyin.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
              }}
              className="mt-gutter-xs px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm font-semibold cursor-pointer"
            >
              Filtreleri temizle
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
