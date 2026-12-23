import { FormEvent, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardX,
  Clock,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { Student, StudyTask, TaskStatus } from '../types';
import { CreateTaskInput } from '../hooks/useRehberStore';
import { trLower } from '../lib/formatters';

interface TasksViewProps {
  tasks: StudyTask[];
  students: Student[];
  onToggleTask: (taskId: string) => Promise<void>;
  onAddTask: (input: CreateTaskInput) => Promise<void>;
  onSelectStudent: (studentId: string) => void;
}

const FILTER_OPTIONS: { id: 'all' | TaskStatus; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'devam', label: 'Devam ediyor' },
  { id: 'veli', label: 'Veli takibi' },
  { id: 'tamamlandi', label: 'Tamamlandı' },
];

export function TasksView({
  tasks,
  students,
  onToggleTask,
  onAddTask,
  onSelectStudent,
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | TaskStatus>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  const [formStudentId, setFormStudentId] = useState(students[0]?.id ?? '');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStatus, setFormStatus] = useState<TaskStatus>('devam');
  const [formNextCheck, setFormNextCheck] = useState('');
  const [saving, setSaving] = useState(false);

  const ongoingCount = tasks.filter((t) => t.status === 'devam').length;
  const parentCount = tasks.filter((t) => t.status === 'veli').length;
  const doneCount = tasks.filter((t) => t.status === 'tamamlandi').length;

  const filteredTasks = useMemo(() => {
    const q = trLower(searchQuery.trim());
    return tasks.filter((t) => {
      if (activeFilter !== 'all' && t.status !== activeFilter) return false;
      if (!q) return true;
      return trLower(
        `${t.title} ${t.description} ${t.studentName} ${t.gradeClass} ${t.topicLabel}`
      ).includes(q);
    });
  }, [tasks, activeFilter, searchQuery]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const targetId = formStudentId || students[0]?.id;
    if (!targetId || !formTitle.trim() || !formDescription.trim()) return;
    setSaving(true);
    try {
      await onAddTask({
        studentId: targetId,
        title: formTitle,
        description: formDescription,
        status: formStatus,
        nextCheckLabel: formNextCheck || 'Planlanacak',
      });
      setFormTitle('');
      setFormDescription('');
      setFormNextCheck('');
      setShowAddForm(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col min-w-0">
      {/* Top Header & Filter Bar */}
      <header className="sticky top-0 z-10 bg-light-surface border-b border-light-outline-variant px-page-margin lg:px-gutter-xl py-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg font-semibold text-light-on-surface">
              Yapılan çalışmalar ve ödevler
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Öğrencilere verilen egzersiz, ödev ve rehberlik etkinliklerinin takip durumu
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
                aria-label="Çalışma, öğrenci veya konu ara"
                placeholder="Çalışma, öğrenci veya konu ara..."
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
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors shrink-0 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-md font-semibold hidden sm:inline">
                  Yeni çalışma
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips */}
        <div
          className="flex flex-wrap items-center gap-gutter-sm"
          role="group"
          aria-label="Çalışma durumu filtreleri"
        >
          {FILTER_OPTIONS.map((opt) => {
            const selected = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveFilter(opt.id)}
                className={`shrink-0 inline-flex items-center px-gutter-lg py-gutter-sm rounded-full transition-colors whitespace-nowrap cursor-pointer ${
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

      <main className="px-page-margin lg:px-gutter-xl py-gutter-xl flex flex-col gap-section">
        {/* Optional Add Task Form */}
        {showAddForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md font-semibold text-light-on-surface">
                Yeni çalışma / ödev ekle
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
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
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as TaskStatus)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
              >
                <option value="devam">Devam ediyor</option>
                <option value="veli">Veli takibi</option>
                <option value="tamamlandi">Tamamlandı</option>
              </select>
              <input
                type="text"
                placeholder="Sonraki kontrol (ör. 28 Ara · 11:00)"
                value={formNextCheck}
                onChange={(e) => setFormNextCheck(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Çalışma başlığı..."
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
            />
            <textarea
              required
              rows={2}
              placeholder="Açıklama ve takip hedefi..."
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface"
            />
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
                {saving ? 'Ekleniyor...' : 'Çalışmayı ekle'}
              </button>
            </div>
          </form>
        )}

        {/* Summary KPI Row */}
        <section
          aria-label="Çalışma özeti"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
        >
          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md font-semibold text-light-on-surface-variant">
                Devam eden çalışma
              </span>
              <Clock className="w-5 h-5 text-light-tertiary" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-headline text-display-lg font-bold text-light-on-surface tabular-nums">
                {ongoingCount}
              </span>
              <span className="font-label text-label-sm font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-tertiary-container text-light-on-tertiary-container">
                Akademik
              </span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md font-semibold text-light-on-surface-variant">
                Veli takibi gereken
              </span>
              <Users className="w-5 h-5 text-light-error" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-headline text-display-lg font-bold text-light-on-surface tabular-nums">
                {parentCount}
              </span>
              <span className="font-label text-label-sm font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container">
                Yarın randevulu
              </span>
            </div>
          </div>

          <div className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md font-semibold text-light-on-surface-variant">
                Tamamlanan
              </span>
              <CheckCircle2 className="w-5 h-5 text-light-primary" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between gap-gutter-sm">
              <span className="font-headline text-display-lg font-bold text-light-on-surface tabular-nums">
                {doneCount}
              </span>
              <span className="font-label text-label-sm font-medium px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container">
                Olumlu ilerleme
              </span>
            </div>
          </div>
        </section>

        {/* Task Cards Grid */}
        <section aria-labelledby="tasks-heading" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="tasks-heading"
              className="font-headline text-headline-md font-semibold text-light-on-surface"
            >
              Öğrenci çalışma listesi
            </h2>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {filteredTasks.length} çalışma
            </span>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="py-gutter-xl px-gutter-lg text-center flex flex-col items-center gap-gutter-sm">
              <ClipboardX className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
              <p className="font-title text-title-md font-semibold text-light-on-surface">
                Eşleşen çalışma bulunamadı
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Arama terimini değiştirmeyi veya tüm filtreleri temizlemeyi deneyin.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              {filteredTasks.map((task) => {
                const isDone = task.status === 'tamamlandi';
                const badgeClass =
                  task.status === 'devam'
                    ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                    : task.status === 'veli'
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-light-secondary-container text-light-on-secondary-container';
                const badgeLabel =
                  task.status === 'devam'
                    ? 'Devam ediyor'
                    : task.status === 'veli'
                    ? 'Veli takibi'
                    : 'Tamamlandı';
                const footerLabel =
                  task.status === 'veli'
                    ? 'Veli randevusu'
                    : isDone
                    ? 'Değerlendirme'
                    : 'Sonraki kontrol';
                const footerColor =
                  task.status === 'veli' ? 'text-light-secondary' : 'text-light-primary';

                return (
                  <article
                    key={task.id}
                    className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors duration-150"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex items-start gap-gutter-md min-w-0">
                          <button
                            type="button"
                            aria-pressed={isDone}
                            aria-label={`${task.title} çalışmasını ${
                              isDone ? 'devam ediyor olarak işaretle' : 'tamamlandı olarak işaretle'
                            }`}
                            onClick={() => void onToggleTask(task.id)}
                            className={`w-6 h-6 mt-0.5 rounded-sm border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isDone
                                ? 'border-light-primary bg-light-primary text-light-on-primary'
                                : 'border-light-outline bg-light-surface-container-lowest text-light-on-primary hover:border-light-primary'
                            }`}
                          >
                            {isDone && <Check className="w-4 h-4" aria-hidden="true" />}
                          </button>
                          <div className="flex flex-col gap-gutter-xs min-w-0">
                            <h3 className="font-title text-title-md font-semibold text-light-on-surface">
                              {task.title}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onSelectStudent(task.studentId)}
                              className="text-left font-body text-body-sm text-light-on-surface-variant hover:text-light-primary hover:underline tabular-nums cursor-pointer"
                            >
                              {task.studentName} · {task.gradeClass} · {task.topicLabel}
                            </button>
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-medium shrink-0 ${badgeClass}`}
                        >
                          {badgeLabel}
                        </span>
                      </header>

                      <p className="font-body text-body-md text-light-on-surface">
                        {task.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {footerLabel}
                      </span>
                      <span className={`font-mono text-mono-md tabular-nums ${footerColor}`}>
                        {task.nextCheckLabel}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
