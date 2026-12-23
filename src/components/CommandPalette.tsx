import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  Calendar,
  ClipboardList,
  ExternalLink,
  Plus,
  Search,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { AppView, Student, TOPIC_META } from '../types';
import { ANNUAL_PROGRAM_2026_2027, OFFICIAL_PROGRAM_PDF_URL } from '../data/annualProgram2026';
import { trLower } from '../lib/formatters';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  students: Student[];
  onNavigate: (view: AppView) => void;
  onNewMeeting: () => void;
  onSelectStudent: (studentId: string) => void;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  shortcut?: string;
  Icon: typeof Users;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  students,
  onNavigate,
  onNewMeeting,
  onSelectStudent,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = trLower(query.trim());

    const baseActions: PaletteItem[] = [
      {
        id: 'act-new-meeting',
        group: 'Hızlı işlemler',
        label: 'Yeni görüşme notu ekle',
        subtitle: 'Öğrenci görüşmesi veya veli takibi başlat',
        shortcut: 'Alt+N',
        Icon: Plus,
        action: () => {
          onClose();
          onNewMeeting();
        },
      },
      {
        id: 'nav-students',
        group: 'Ekranlar',
        label: 'Öğrenciler ve görüşme geçmişi',
        shortcut: 'Alt+1',
        Icon: Users,
        action: () => {
          onClose();
          onNavigate('students');
        },
      },
      {
        id: 'nav-calendar',
        group: 'Ekranlar',
        label: 'Takvim ve randevular',
        shortcut: 'Alt+2',
        Icon: Calendar,
        action: () => {
          onClose();
          onNavigate('calendar');
        },
      },
      {
        id: 'nav-tasks',
        group: 'Ekranlar',
        label: 'Yapılan çalışmalar ve ödevler',
        shortcut: 'Alt+3',
        Icon: ClipboardList,
        action: () => {
          onClose();
          onNavigate('tasks');
        },
      },
      {
        id: 'nav-program',
        group: 'Ekranlar',
        label: '2026–2027 Yıllık Rehberlik Programı',
        subtitle: '77 resmi çalışma ve filtreler',
        shortcut: 'Alt+4',
        Icon: BookMarked,
        action: () => {
          onClose();
          onNavigate('program');
        },
      },
      {
        id: 'act-pdf',
        group: 'Belgeler',
        label: 'Resmi RPD Programı PDF dosyasını aç',
        subtitle: 'Veliköy OSB MTAL 2026–2027',
        Icon: ExternalLink,
        action: () => {
          onClose();
          const link = document.createElement('a');
          link.href = OFFICIAL_PROGRAM_PDF_URL;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.click();
        },
      },
    ];

    const studentItems: PaletteItem[] = students.map((s) => ({
      id: `stu-${s.id}`,
      group: 'Öğrenciler',
      label: s.fullName,
      subtitle: `${s.gradeClass} · ${TOPIC_META[s.topic].label}`,
      Icon: UserIcon,
      action: () => {
        onClose();
        onSelectStudent(s.id);
      },
    }));

    const programItems: PaletteItem[] = q
      ? ANNUAL_PROGRAM_2026_2027.filter((p) =>
          trLower(`${p.code} ${p.title} ${p.monthLabel} ${p.target} ${p.classesSummary}`).includes(q)
        )
          .slice(0, 6)
          .map((p) => ({
            id: `prg-${p.id}`,
            group: 'Yıllık plan',
            label: `${p.code} · ${p.title}`,
            subtitle: `${p.dateRangeLabel} · ${p.classesSummary}`,
            Icon: BookMarked,
            action: () => {
              onClose();
              onNavigate('program');
            },
          }))
      : [];

    const filteredBase = q
      ? baseActions.filter((item) =>
          trLower(`${item.label} ${item.subtitle ?? ''} ${item.group}`).includes(q)
        )
      : baseActions;

    const filteredStudents = q
      ? studentItems.filter((item) =>
          trLower(`${item.label} ${item.subtitle ?? ''}`).includes(q)
        )
      : studentItems.slice(0, 5);

    return [...filteredBase, ...filteredStudents, ...programItems];
  }, [query, students, onClose, onNavigate, onNewMeeting, onSelectStudent]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          items.length ? (prev - 1 + items.length) % items.length : 0
        );
      } else if (e.key === 'Enter' && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].action();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, items, activeIndex, onClose]);

  if (!open) return null;

  const grouped: { group: string; entries: { item: PaletteItem; index: number }[] }[] = [];
  items.forEach((item, index) => {
    const existing = grouped.find((g) => g.group === item.group);
    if (existing) existing.entries.push({ item, index });
    else grouped.push({ group: item.group, entries: [{ item, index }] });
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hızlı komut ve arama"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-gutter-sm px-gutter-lg py-gutter-md border-b border-light-outline-variant">
          <Search className="w-5 h-5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Öğrenci, yıllık plan çalışması veya komut ara..."
            className="w-full bg-transparent border-none p-0 font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-[11px]">
            Esc
          </kbd>
        </div>

        <div className="overflow-y-auto p-gutter-sm flex flex-col gap-gutter-sm">
          {grouped.length === 0 ? (
            <div className="py-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">
              Eşleşen sonuç bulunamadı.
            </div>
          ) : (
            grouped.map((section) => (
              <div key={section.group} className="flex flex-col gap-0.5">
                <span className="px-gutter-sm py-1 font-label text-label-sm font-semibold text-light-on-surface-variant">
                  {section.group}
                </span>
                {section.entries.map(({ item, index }) => {
                  const Icon = item.Icon;
                  const active = index === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={item.action}
                      className={`w-full flex items-center justify-between gap-gutter-md px-gutter-sm py-gutter-sm rounded-md text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-surface-container-low text-light-primary'
                          : 'text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-md shrink-0 ${
                            active
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="font-title text-body-md font-semibold truncate">
                            {item.label}
                          </span>
                          {item.subtitle && (
                            <span className="font-body text-body-sm text-light-on-surface-variant truncate text-[12px]">
                              {item.subtitle}
                            </span>
                          )}
                        </div>
                      </div>
                      {item.shortcut && (
                        <kbd className="shrink-0 px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-[11px]">
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="px-gutter-lg py-gutter-xs border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between font-label text-[11px] text-light-on-surface-variant">
          <span>↑↓ ile seç · Enter ile aç</span>
          <span>RehberNot Masaüstü</span>
        </div>
      </div>
    </div>
  );
}
