import { ReactNode, useState } from 'react';
import {
  BookMarked,
  Calendar,
  ChevronRight,
  ClipboardList,
  Keyboard,
  LogIn,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { AppView } from '../types';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onNewMeeting: () => void;
  onOpenCommandPalette: () => void;
  studentCount: number;
  weeklyMeetingsCount: number;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

const SIDEBAR_STORAGE_KEY = 'rehbernot_sidebar_collapsed';

const VIEW_TITLES: Record<AppView, string> = {
  students: 'Öğrenciler',
  studentDetail: 'Öğrenci Detay',
  newMeeting: 'Yeni Görüşme',
  calendar: 'Takvim ve Randevular',
  tasks: 'Çalışmalar ve Ödevler',
  program: '2026–2027 Yıllık Plan',
};

const SHORTCUTS = [
  { keys: 'Ctrl + K', desc: 'Hızlı arama ve komut paleti' },
  { keys: 'Alt + N', desc: 'Yeni görüşme notu ekle' },
  { keys: 'Alt + 1', desc: 'Öğrenciler sekmesi' },
  { keys: 'Alt + 2', desc: 'Takvim sekmesi' },
  { keys: 'Alt + 3', desc: 'Çalışmalar sekmesi' },
  { keys: 'Alt + 4', desc: 'Yıllık Plan sekmesi' },
  { keys: 'Esc', desc: 'Açık pencereyi kapat' },
];

export function AppShell({
  currentView,
  onNavigate,
  onNewMeeting,
  onOpenCommandPalette,
  studentCount,
  weeklyMeetingsCount,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showShortcuts, setShowShortcuts] = useState(false);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const activeTab: 'students' | 'calendar' | 'tasks' | 'program' =
    currentView === 'studentDetail'
      ? 'students'
      : (currentView as 'students' | 'calendar' | 'tasks' | 'program');

  const navItems: {
    id: 'students' | 'calendar' | 'tasks' | 'program';
    label: string;
    shortcut: string;
    Icon: typeof Users;
  }[] = [
    { id: 'students', label: 'Öğrenciler', shortcut: '1', Icon: Users },
    { id: 'calendar', label: 'Takvim', shortcut: '2', Icon: Calendar },
    { id: 'tasks', label: 'Çalışmalar', shortcut: '3', Icon: ClipboardList },
    { id: 'program', label: 'Yıllık Plan', shortcut: '4', Icon: BookMarked },
  ];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden w-full bg-light-surface flex flex-col lg:flex-row">
      {/* Persistent Collapsible Left Rail (Desktop) */}
      <aside
        className={`hidden lg:flex shrink-0 h-screen bg-light-primary text-light-on-primary flex-col justify-between transition-[width] duration-200 border-r border-light-on-primary/10 ${
          collapsed ? 'w-[74px] p-gutter-sm' : 'w-[260px] p-gutter-lg'
        }`}
      >
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand Header + Collapse Toggle */}
          <div
            className={`flex items-center gap-gutter-sm ${
              collapsed ? 'flex-col justify-center' : 'justify-between'
            }`}
          >
            <button
              type="button"
              onClick={() => onNavigate('students')}
              title="RehberNot"
              className={`flex items-center gap-gutter-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-primary rounded-md min-w-0 ${
                collapsed ? 'justify-center' : ''
              }`}
            >
              <BrandLogo sizeClass={collapsed ? 'w-10 h-10' : 'w-10 h-10'} />
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-sm text-light-surface-variant truncate">
                    Veliköy OSB MTAL
                  </span>
                  <span className="font-headline text-title-md text-light-on-primary font-semibold truncate">
                    RehberNot
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
              title={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-light-surface-variant hover:bg-light-primary-container hover:text-light-on-primary transition-colors cursor-pointer shrink-0"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Primary Action */}
          <button
            type="button"
            onClick={onNewMeeting}
            title="Yeni görüşme (Alt+N)"
            className={`w-full inline-flex items-center rounded-md bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-variant transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-primary cursor-pointer whitespace-nowrap ${
              collapsed ? 'justify-center h-10' : 'justify-between px-gutter-md py-gutter-sm'
            }`}
          >
            <span className="inline-flex items-center gap-gutter-sm">
              <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!collapsed && (
                <span className="font-label text-label-lg font-semibold">Yeni görüşme</span>
              )}
            </span>
            {!collapsed && (
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant">
                Alt+N
              </kbd>
            )}
          </button>

          {/* Primary Navigation */}
          <nav aria-label="Ana gezinme" className="flex flex-col gap-1">
            {navItems.map(({ id, label, shortcut, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  title={collapsed ? `${label} (Alt+${shortcut})` : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center rounded-md transition-colors duration-150 text-left cursor-pointer whitespace-nowrap ${
                    collapsed
                      ? 'justify-center h-10'
                      : 'justify-between px-gutter-md py-gutter-sm'
                  } ${
                    isActive
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-surface-variant hover:bg-light-primary-container/70'
                  }`}
                >
                  <span className="inline-flex items-center gap-gutter-md min-w-0">
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    {!collapsed && (
                      <span className="font-label text-label-lg font-semibold truncate">
                        {label}
                      </span>
                    )}
                  </span>
                  {!collapsed && (
                    <kbd className="font-mono text-[10px] text-light-surface-variant/75">
                      {shortcut}
                    </kbd>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Weekly Summary + Counselor Auth */}
        <div className="flex flex-col gap-gutter-md">
          {!collapsed && (
            <div className="bg-light-primary-container rounded-md p-gutter-md flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-surface-variant">
                Haftalık özet
              </span>
              <p className="font-headline text-title-lg text-light-on-primary font-semibold tabular-nums">
                {studentCount} öğrenci
              </p>
              <p className="font-body text-body-sm text-light-surface-variant tabular-nums">
                Bu hafta {weeklyMeetingsCount} görüşme kaydedildi
              </p>
            </div>
          )}

          {!authLoading && (
            <div className="pt-gutter-sm border-t border-light-on-primary/15">
              {user ? (
                <div
                  className={`flex items-center gap-gutter-sm ${
                    collapsed ? 'justify-center' : 'justify-between'
                  }`}
                >
                  {!collapsed && (
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-primary truncate">
                        {user.displayName || 'Rehber Öğretmen'}
                      </span>
                      <span className="font-body text-body-sm text-light-surface-variant truncate text-[12px]">
                        {user.email}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={onSignOut}
                    aria-label="Çıkış yap"
                    title="Çıkış yap"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary-container text-light-on-primary hover:bg-light-surface-variant hover:text-light-primary transition-colors shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  title="Giriş yap"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded-md bg-light-primary-container text-light-on-primary hover:bg-light-surface-variant hover:text-light-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {!collapsed && (
                    <span className="font-label text-label-md font-semibold">
                      Giriş yap
                    </span>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Compact Brand Bar */}
      <div className="lg:hidden bg-light-primary text-light-on-primary px-page-margin py-gutter-md flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => onNavigate('students')}
          className="flex items-center gap-gutter-md text-left min-w-0"
        >
          <BrandLogo sizeClass="w-10 h-10" />
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm text-light-surface-variant truncate">
              Veliköy OSB MTAL
            </span>
            <span className="font-headline text-title-md text-light-on-primary font-semibold truncate">
              RehberNot
            </span>
          </div>
        </button>
        <div className="flex items-center gap-gutter-xs shrink-0">
          {!authLoading &&
            (user ? (
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Çıkış yap"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                aria-label="Giriş yap"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary font-label text-label-sm whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Giriş</span>
              </button>
            ))}
        </div>
      </div>

      {/* Desktop Window Column (Top App Bar + Independent Scrollable Content Pane) */}
      <div className="flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-hidden">
        {/* Desktop Top Window Toolbar */}
        <header className="hidden lg:flex items-center justify-between gap-gutter-md h-12 shrink-0 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-xl">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
              Veliköy OSB MTAL
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-light-outline shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm font-semibold text-light-on-surface truncate">
              {VIEW_TITLES[currentView]}
            </span>
          </div>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center justify-between gap-gutter-lg w-[340px] px-gutter-md py-1.5 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm truncate">
              <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Öğrenci, plan veya komut ara...</span>
            </span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant shrink-0">
              Ctrl+K
            </kbd>
          </button>

          {/* Right Desktop Controls */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => setShowShortcuts(true)}
              aria-label="Klavye kısayolları"
              title="Klavye kısayolları"
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary transition-colors cursor-pointer"
            >
              <Keyboard className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums pl-gutter-xs border-l border-light-outline-variant">
              22 Ara 2026
            </span>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <div className="flex-1 min-w-0 flex flex-col lg:overflow-y-auto pb-24 lg:pb-0">
          {children}
        </div>
      </div>

      {/* Keyboard Shortcuts Dialog */}
      {showShortcuts && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-title"
          onClick={() => setShowShortcuts(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2
                id="shortcuts-title"
                className="font-headline text-title-lg font-semibold text-light-on-surface"
              >
                Klavye kısayolları
              </h2>
              <button
                type="button"
                onClick={() => setShowShortcuts(false)}
                aria-label="Kapat"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="flex flex-col gap-gutter-xs">
              {SHORTCUTS.map((s) => (
                <li
                  key={s.keys}
                  className="flex items-center justify-between gap-gutter-md py-1.5 border-b border-light-outline-variant/50 last:border-b-0"
                >
                  <span className="font-body text-body-sm text-light-on-surface">
                    {s.desc}
                  </span>
                  <kbd className="font-mono text-[11px] px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant shrink-0">
                    {s.keys}
                  </kbd>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Mobile Floating Action Button */}
      <button
        type="button"
        onClick={onNewMeeting}
        className="lg:hidden fixed bottom-20 right-4 z-30 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary shadow-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
      >
        <Plus className="w-5 h-5" aria-hidden="true" />
        <span className="font-label text-label-lg font-semibold">Yeni görüşme</span>
      </button>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobil ana gezinme"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-lg py-gutter-xs"
      >
        <ul className="grid grid-cols-4 items-center">
          {navItems.map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs transition-colors ${
                    isActive
                      ? 'text-light-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-full ${
                      isActive ? 'bg-light-surface-variant' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="font-label text-label-sm">{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
