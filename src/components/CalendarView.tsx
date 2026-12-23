import { FormEvent, useMemo, useState } from 'react';
import {
  CalendarDays,
  CalendarPlus,
  CalendarX,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  FileText,
  Lightbulb,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  Appointment,
  AppointmentType,
  Student,
  TODAY_ISO,
} from '../types';
import { ANNUAL_PROGRAM_2026_2027 } from '../data/annualProgram2026';
import { CreateAppointmentInput } from '../hooks/useRehberStore';
import {
  buildMonthGrid,
  formatDayGroupHeading,
  getMonthTitleTR,
  trLower,
} from '../lib/formatters';

interface CalendarViewProps {
  appointments: Appointment[];
  students: Student[];
  completedProgramIds: Set<string>;
  onSelectStudent: (studentId: string) => void;
  onToggleProgramItem: (itemId: string) => void;
  onOpenProgram: () => void;
  onAddAppointment: (input: CreateAppointmentInput) => Promise<void>;
}

const WEEKDAYS_TR = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export function CalendarView({
  appointments,
  students,
  completedProgramIds,
  onSelectStudent,
  onToggleProgramItem,
  onOpenProgram,
  onAddAppointment,
}: CalendarViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | AppointmentType>('all');
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // December (0-indexed)
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [formStudentId, setFormStudentId] = useState(students[0]?.id ?? '');
  const [formType, setFormType] = useState<AppointmentType>('ogrenci');
  const [formDate, setFormDate] = useState(TODAY_ISO);
  const [formTime, setFormTime] = useState('13:30');
  const [formSummary, setFormSummary] = useState('');
  const [formTip, setFormTip] = useState('');
  const [saving, setSaving] = useState(false);

  const monthCells = useMemo(() => buildMonthGrid(calYear, calMonth), [calYear, calMonth]);

  const appointmentsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const a of appointments) {
      map[a.date] = map[a.date] ? [...map[a.date], a] : [a];
    }
    return map;
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const q = trLower(searchQuery.trim());
    return appointments
      .filter((a) => {
        if (activeFilter !== 'all' && a.appointmentType !== activeFilter) return false;
        if (selectedDay && a.date !== selectedDay) return false;
        if (!q) return true;
        return trLower(
          `${a.studentName} ${a.gradeClass} ${a.topicLabel} ${a.summary} ${a.tip}`
        ).includes(q);
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [appointments, activeFilter, selectedDay, searchQuery]);

  const dayGroups = useMemo(() => {
    const groups: { date: string; items: Appointment[] }[] = [];
    for (const app of filteredAppointments) {
      const existing = groups.find((g) => g.date === app.date);
      if (existing) {
        existing.items.push(app);
      } else {
        groups.push({ date: app.date, items: [app] });
      }
    }
    return groups;
  }, [filteredAppointments]);

  const studentMeetCount = appointments.filter((a) => a.appointmentType === 'ogrenci').length;
  const parentMeetCount = appointments.filter((a) => a.appointmentType === 'veli').length;

  const hasProgramOnDate = useMemo(() => {
    const cache = new Map<string, boolean>();
    return (iso: string) => {
      if (cache.has(iso)) return cache.get(iso)!;
      const found = ANNUAL_PROGRAM_2026_2027.some(
        (entry) => entry.startDate <= iso && entry.endDate >= iso
      );
      cache.set(iso, found);
      return found;
    };
  }, []);

  const weeklyProgramItems = useMemo(() => {
    if (selectedDay) {
      const exact = ANNUAL_PROGRAM_2026_2027.filter(
        (item) => item.startDate <= selectedDay && item.endDate >= selectedDay
      );
      if (exact.length > 0) return { heading: 'Yıllık plan · Seçili gün', items: exact };

      const sameMonth = ANNUAL_PROGRAM_2026_2027.filter(
        (item) => item.year === calYear && item.monthIndex === calMonth
      );
      return {
        heading: `Yıllık plan · ${getMonthTitleTR(calYear, calMonth)}`,
        items: sameMonth.slice(0, 6),
      };
    }

    // Default: current week (21–25 Ara) + upcoming week (28–31 Ara)
    const upcoming = ANNUAL_PROGRAM_2026_2027.filter(
      (item) => item.startDate >= '2026-12-21' && item.startDate <= '2026-12-31'
    );
    return { heading: 'Yıllık plan · Bu ve gelecek hafta', items: upcoming };
  }, [selectedDay, calYear, calMonth]);

  const planCompletedCount = weeklyProgramItems.items.filter((p) =>
    completedProgramIds.has(p.id)
  ).length;

  const goPrevMonth = () => {
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleCreateAppointment = async (e: FormEvent) => {
    e.preventDefault();
    const targetId = formStudentId || students[0]?.id;
    if (!targetId || !formSummary.trim()) return;
    setSaving(true);
    try {
      await onAddAppointment({
        studentId: targetId,
        appointmentType: formType,
        date: formDate,
        time: formTime,
        summary: formSummary,
        tip: formTip,
      });
      setFormSummary('');
      setFormTip('');
      setShowAddForm(false);
    } finally {
      setSaving(false);
    }
  };

  const renderAppointmentCard = (app: Appointment, compact = false) => {
    const isParent = app.appointmentType === 'veli';
    return (
      <article
        key={app.id}
        onClick={() => onSelectStudent(app.studentId)}
        className={`bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col ${
          compact ? 'h-full justify-between' : ''
        } gap-gutter-md hover:border-light-primary transition-colors duration-150 cursor-pointer`}
      >
        <div className="flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-md min-w-0">
              <div
                className={`px-gutter-md py-gutter-xs rounded-md shrink-0 ${
                  isParent
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'bg-light-primary-container text-light-on-primary-container'
                }`}
              >
                <span className="font-mono text-mono-md tabular-nums">{app.time}</span>
              </div>
              <div className="flex flex-col min-w-0">
                <h3 className="font-title text-title-md font-semibold text-light-on-surface truncate">
                  {app.studentName}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  {app.gradeClass} · {app.topicLabel}
                </p>
              </div>
            </div>
            {!compact && (
              <span
                className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-medium shrink-0 ${
                  isParent
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-light-tertiary-container text-light-on-tertiary-container'
                }`}
              >
                {isParent ? 'Veli randevusu' : 'Öğrenci görüşmesi'}
              </span>
            )}
          </header>

          <p className="font-body text-body-md text-light-on-surface">{app.summary}</p>

          {!compact && app.tip && (
            <div className="flex items-start gap-gutter-sm bg-light-secondary-container rounded-md p-gutter-md">
              <Lightbulb
                className="w-[18px] h-[18px] text-light-on-secondary-container shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold text-light-on-secondary-container">
                  Yeni oturum ipucu
                </span>
                <p className="font-body text-body-sm text-light-on-surface">{app.tip}</p>
              </div>
            </div>
          )}
        </div>

        {compact && (
          <span
            className={`self-start inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-medium ${
              isParent
                ? 'bg-light-error-container text-light-on-error-container'
                : 'bg-light-tertiary-container text-light-on-tertiary-container'
            }`}
          >
            {isParent ? 'Veli randevusu' : 'Öğrenci görüşmesi'}
          </span>
        )}
      </article>
    );
  };

  return (
    <div className="flex flex-col min-w-0">
      {/* Top Header & Filter Bar */}
      <header className="sticky top-0 z-10 bg-light-surface border-b border-light-outline-variant px-page-margin lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg font-semibold text-light-on-surface">
              Takvim ve randevular
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Haftalık öğrenci görüşmeleri, kontrol oturumları ve veli randevuları
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm w-full lg:w-auto">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center w-full lg:w-[290px] bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors"
            >
              <Search
                className="w-5 h-5 text-light-on-surface-variant mr-gutter-sm shrink-0"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Randevu veya öğrenci ara"
                placeholder="Randevu, öğrenci veya konu ara..."
                className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
              />
            </form>
            {students.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFormStudentId(students[0]?.id ?? '');
                  setShowAddForm((v) => !v);
                }}
                aria-label="Randevu ekle"
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors shrink-0 whitespace-nowrap cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-md font-semibold hidden sm:inline">
                  Randevu ekle
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips */}
        <div
          className="flex flex-wrap items-center gap-gutter-sm"
          role="group"
          aria-label="Randevu türü filtreleri"
        >
          {(
            [
              { id: 'all', label: 'Tümü' },
              { id: 'ogrenci', label: 'Öğrenci görüşmesi' },
              { id: 'veli', label: 'Veli randevusu' },
            ] as const
          ).map((chip) => {
            const selected = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveFilter(chip.id)}
                className={`shrink-0 inline-flex items-center px-gutter-lg py-gutter-sm rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="font-label text-label-md font-semibold">{chip.label}</span>
              </button>
            );
          })}

          {selectedDay && (
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm font-semibold cursor-pointer"
            >
              <span>{formatDayGroupHeading(selectedDay)}</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Optional Add Appointment Form */}
      {showAddForm && (
        <div className="px-page-margin lg:px-gutter-xl pt-gutter-lg">
          <form
            onSubmit={handleCreateAppointment}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md font-semibold text-light-on-surface">
                Yeni randevu planla
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md">
              <select
                value={formStudentId}
                onChange={(e) => setFormStudentId(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} · {s.gradeClass}
                  </option>
                ))}
              </select>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as AppointmentType)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
              >
                <option value="ogrenci">Öğrenci görüşmesi</option>
                <option value="veli">Veli randevusu</option>
              </select>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums"
              />
              <input
                type="time"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <input
                type="text"
                required
                placeholder="Randevu özeti..."
                value={formSummary}
                onChange={(e) => setFormSummary(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
              />
              <input
                type="text"
                placeholder="Yeni oturum ipucu (opsiyonel)..."
                value={formTip}
                onChange={(e) => setFormTip(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
              />
            </div>
            <div className="flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-gutter-md py-gutter-xs rounded-full text-light-on-surface-variant font-label text-label-md cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md font-semibold disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Kaydediliyor...' : 'Randevuyu kaydet'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Calendar + Schedule Workspace */}
      <main className="px-page-margin lg:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Column: Monthly Calendar & Weekly Summary */}
        <section aria-labelledby="calendar-heading" className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-primary-container text-light-on-primary-container">
                  <CalendarDays className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <h2
                  id="calendar-heading"
                  className="font-headline text-headline-md font-semibold text-light-on-surface"
                >
                  {getMonthTitleTR(calYear, calMonth)}
                </h2>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={goPrevMonth}
                  aria-label="Önceki ay"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNextMonth}
                  aria-label="Sonraki ay"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-gutter-xs text-center">
              {WEEKDAYS_TR.map((day) => (
                <span
                  key={day}
                  className="font-label text-label-sm text-light-on-surface-variant py-gutter-xs"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-gutter-xs text-center">
              {monthCells.map((cell) => {
                const dayApps = appointmentsByDate[cell.iso] ?? [];
                const isToday = cell.iso === TODAY_ISO;
                const isSelected = selectedDay === cell.iso;
                const hasParent = dayApps.some((a) => a.appointmentType === 'veli');
                const hasStudent = dayApps.some((a) => a.appointmentType === 'ogrenci');
                const hasProgram = cell.inCurrentMonth && hasProgramOnDate(cell.iso);

                let cellClass = 'flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs text-light-on-surface';
                let dotClass = '';

                if (!cell.inCurrentMonth) {
                  cellClass = 'py-gutter-sm text-light-outline';
                } else if (isToday) {
                  cellClass =
                    'flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md bg-light-primary text-light-on-primary';
                  dotClass = 'bg-light-surface-variant';
                } else if (hasParent) {
                  cellClass =
                    'flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md bg-light-secondary-container text-light-on-secondary-container';
                  dotClass = 'bg-light-secondary';
                } else if (hasStudent) {
                  cellClass =
                    'flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md bg-light-tertiary-container text-light-on-tertiary-container';
                  dotClass = 'bg-light-tertiary';
                }

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() =>
                      setSelectedDay((prev) => (prev === cell.iso ? null : cell.iso))
                    }
                    className={`${cellClass} ${
                      isSelected ? 'ring-2 ring-light-primary' : ''
                    } hover:opacity-90 transition-opacity rounded-md cursor-pointer`}
                  >
                    <span className="font-mono text-mono-md tabular-nums">{cell.day}</span>
                    {(dotClass || hasProgram) && (
                      <span className="inline-flex items-center gap-0.5 h-1.5">
                        {dotClass && <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />}
                        {hasProgram && !isToday && (
                          <span className="w-1.5 h-1.5 rounded-full bg-light-primary/45" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center gap-gutter-md">
              <div className="flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-light-primary shrink-0" />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Bugün
                </span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-light-secondary shrink-0" />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Veli randevusu
                </span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-light-tertiary shrink-0" />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Öğrenci kontrolü
                </span>
              </div>
            </div>
          </div>

          {/* Weekly Load Summary */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <h3 className="font-title text-title-md font-semibold text-light-on-surface">
              Bu haftanın dağılımı
            </h3>
            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Öğrenci görüşmesi
                </span>
                <span className="font-headline text-headline-lg font-bold text-light-primary tabular-nums">
                  {studentMeetCount}
                </span>
              </div>
              <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Veli randevusu
                </span>
                <span className="font-headline text-headline-lg font-bold text-light-secondary tabular-nums">
                  {parentMeetCount}
                </span>
              </div>
            </div>
          </div>

          {/* Annual Guidance Plan Weekly Reminders */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-tertiary-container text-light-on-tertiary-container shrink-0">
                  <FileText className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <h3 className="font-title text-title-md font-semibold text-light-on-surface truncate">
                  {weeklyProgramItems.heading}
                </h3>
              </div>
              <span className="font-mono text-mono-md text-light-tertiary tabular-nums shrink-0">
                {planCompletedCount}/{weeklyProgramItems.items.length}
              </span>
            </div>

            {weeklyProgramItems.items.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Bu dönem için yıllık plan çalışması bulunmuyor.
              </p>
            ) : (
              <ul className="flex flex-col gap-gutter-sm">
                {weeklyProgramItems.items.map((item) => {
                  const done = completedProgramIds.has(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onToggleProgramItem(item.id)}
                        className="w-full text-left flex items-start gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low hover:bg-light-surface-container transition-colors cursor-pointer"
                      >
                        {done ? (
                          <CheckCircle2
                            className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="w-[18px] h-[18px] text-light-tertiary shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <span
                            className={`font-title text-body-md ${
                              done
                                ? 'text-light-on-surface-variant line-through'
                                : 'text-light-on-surface'
                            }`}
                          >
                            {item.code} · {item.title}
                          </span>
                          <span
                            className={`font-mono text-mono-md tabular-nums ${
                              done
                                ? 'text-light-primary'
                                : 'text-light-on-surface-variant'
                            }`}
                          >
                            {done ? 'Tamamlandı' : item.dateRangeLabel}
                          </span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <button
              type="button"
              onClick={onOpenProgram}
              className="self-start inline-flex items-center gap-gutter-xs font-label text-label-sm font-semibold text-light-primary hover:underline cursor-pointer"
            >
              <span>Tüm {ANNUAL_PROGRAM_2026_2027.length} çalışmayı gör</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Right Column: Chronological Appointment Feed */}
        <section
          aria-label="Haftalık randevu akışı"
          className="lg:col-span-7 flex flex-col gap-gutter-xl"
        >
          {dayGroups.map((group) => {
            const isToday = group.date === TODAY_ISO;
            const hasOnlyParent = group.items.every((i) => i.appointmentType === 'veli');
            const isCompactPair = group.items.length >= 2 && !isToday;

            return (
              <div key={group.date} className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-sm ${
                        isToday
                          ? 'bg-light-primary text-light-on-primary'
                          : hasOnlyParent
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-surface-container text-light-on-surface'
                      }`}
                    >
                      {hasOnlyParent ? (
                        <Users className="w-[18px] h-[18px]" aria-hidden="true" />
                      ) : (
                        <CalendarDays className="w-[18px] h-[18px]" aria-hidden="true" />
                      )}
                    </span>
                    <h2 className="font-headline text-headline-md font-semibold text-light-on-surface">
                      {formatDayGroupHeading(group.date)}
                    </h2>
                  </div>
                  <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                    {group.items.length} {hasOnlyParent ? 'randevu' : 'görüşme'}
                  </span>
                </div>

                {isCompactPair ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
                    {group.items.map((app) => renderAppointmentCard(app, true))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-gutter-md">
                    {group.items.map((app) => renderAppointmentCard(app, false))}
                  </div>
                )}
              </div>
            );
          })}

          {dayGroups.length === 0 && (
            <div className="py-gutter-xl px-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
              <CalendarX className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
              <p className="font-title text-title-md font-semibold text-light-on-surface">
                Eşleşen randevu bulunamadı
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Arama terimini değiştirmeyi veya tüm filtreleri temizlemeyi deneyin.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
