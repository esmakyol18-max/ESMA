import { ReactNode } from 'react';
import {
  Calendar,
  ClipboardList,
  LogIn,
  LogOut,
  Plus,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { AppView } from '../types';
import { BrandLogo } from './BrandLogo';

interface AppShellProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onNewMeeting: () => void;
  studentCount: number;
  weeklyMeetingsCount: number;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  children: ReactNode;
}

export function AppShell({
  currentView,
  onNavigate,
  onNewMeeting,
  studentCount,
  weeklyMeetingsCount,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  children,
}: AppShellProps) {
  const activeTab: 'students' | 'calendar' | 'tasks' =
    currentView === 'studentDetail' ? 'students' : (currentView as 'students' | 'calendar' | 'tasks');

  const navItems: {
    id: 'students' | 'calendar' | 'tasks';
    label: string;
    Icon: typeof Users;
  }[] = [
    { id: 'students', label: 'Öğrenciler', Icon: Users },
    { id: 'calendar', label: 'Takvim', Icon: Calendar },
    { id: 'tasks', label: 'Çalışmalar', Icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col lg:flex-row">
      {/* Persistent Left Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-[272px] shrink-0 lg:sticky lg:top-0 lg:h-screen bg-light-primary text-light-on-primary flex-col justify-between p-gutter-lg gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Header */}
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="flex items-center gap-gutter-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-primary rounded-md"
          >
            <BrandLogo />
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-sm text-light-surface-variant truncate">
                Veliköy OSB MTAL
              </span>
              <span className="font-headline text-title-lg text-light-on-primary font-semibold truncate">
                Rehberlik Servisi
              </span>
            </div>
          </button>

          {/* Primary Action */}
          <button
            type="button"
            onClick={onNewMeeting}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-variant transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-on-primary cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-lg font-semibold">Yeni görüşme</span>
          </button>

          {/* Primary Navigation */}
          <nav aria-label="Ana gezinme" className="flex flex-col gap-gutter-xs">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded-md transition-colors duration-150 text-left cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container text-light-on-primary-container'
                      : 'text-light-surface-variant hover:bg-light-primary-container/70'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg font-semibold">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Weekly Summary + Counselor Auth */}
        <div className="flex flex-col gap-gutter-md">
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

          {!authLoading && (
            <div className="pt-gutter-sm border-t border-light-on-primary/15">
              {user ? (
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-label-sm text-light-on-primary truncate">
                      {user.displayName || 'Rehber Öğretmen'}
                    </span>
                    <span className="font-body text-body-sm text-light-surface-variant truncate text-[12px]">
                      {user.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    aria-label="Çıkış yap"
                    title="Çıkış yap"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary hover:bg-light-surface-variant hover:text-light-primary transition-colors shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-primary-container text-light-on-primary hover:bg-light-surface-variant hover:text-light-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md font-semibold">
                    Google ile giriş yap
                  </span>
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
              Rehberlik Servisi
            </span>
          </div>
        </button>
        {!authLoading &&
          (user ? (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Çıkış yap"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              aria-label="Google ile giriş yap"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary font-label text-label-sm whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Giriş</span>
            </button>
          ))}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-0">{children}</div>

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
        <ul className="grid grid-cols-3 items-center">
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
                    className={`inline-flex items-center justify-center px-gutter-lg py-gutter-xs rounded-full ${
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
