import { useEffect, useMemo, useState } from 'react';
import { AppView } from './types';
import { useRehberStore } from './hooks/useRehberStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { LoginScreen } from './components/LoginScreen';
import { BrandLogo } from './components/BrandLogo';
import { StudentsView } from './components/StudentsView';
import { StudentDetailView } from './components/StudentDetailView';
import { NewMeetingView } from './components/NewMeetingView';
import { CalendarView } from './components/CalendarView';
import { TasksView } from './components/TasksView';
import { AnnualProgramView } from './components/AnnualProgramView';
import { CommandPalette } from './components/CommandPalette';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  DEFAULT_COMPLETED_PROGRAM_IDS,
  loadCompletedProgramIds,
  saveCompletedProgramIds,
} from './data/annualProgram2026';

function RehberNotApp() {
  const store = useRehberStore();
  const [currentView, setCurrentView] = useState<AppView>('students');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [preselectedMeetingStudentId, setPreselectedMeetingStudentId] = useState<
    string | undefined
  >(undefined);
  const [previewEntered, setPreviewEntered] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [completedProgramIds, setCompletedProgramIds] = useState<Set<string>>(() =>
    loadCompletedProgramIds()
  );

  // Honor desktop PWA launch shortcuts (?action=new-meeting, ?view=calendar, etc.)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    const view = params.get('view');
    if (action === 'new-meeting') {
      setCurrentView('newMeeting');
    } else if (view === 'calendar' || view === 'tasks' || view === 'program' || view === 'students') {
      setCurrentView(view);
    }
  }, []);

  // Desktop global keyboard shortcuts (Ctrl+K / Cmd+K, Alt+1..4, Alt+N)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((open) => !open);
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === '1') {
          e.preventDefault();
          setSelectedStudentId(null);
          setCurrentView('students');
        } else if (k === '2') {
          e.preventDefault();
          setSelectedStudentId(null);
          setCurrentView('calendar');
        } else if (k === '3') {
          e.preventDefault();
          setSelectedStudentId(null);
          setCurrentView('tasks');
        } else if (k === '4') {
          e.preventDefault();
          setSelectedStudentId(null);
          setCurrentView('program');
        } else if (k === 'n') {
          e.preventDefault();
          setPreselectedMeetingStudentId(selectedStudentId ?? undefined);
          setCurrentView('newMeeting');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStudentId]);

  const handleToggleProgramItem = (id: string) => {
    setCompletedProgramIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveCompletedProgramIds(next);
      return next;
    });
  };

  const handleResetProgramDefaults = () => {
    const next = new Set(DEFAULT_COMPLETED_PROGRAM_IDS);
    setCompletedProgramIds(next);
    saveCompletedProgramIds(next);
  };

  const selectedStudent = useMemo(
    () => store.students.find((s) => s.id === selectedStudentId) ?? null,
    [store.students, selectedStudentId]
  );

  // Keep browser tab title synchronized with the active screen
  useEffect(() => {
    const titles: Record<AppView, string> = {
      students: 'Öğrenciler — RehberNot',
      studentDetail: selectedStudent
        ? `${selectedStudent.fullName} — RehberNot`
        : 'Öğrenci Detay — RehberNot',
      newMeeting: 'Yeni Görüşme Notu — RehberNot',
      calendar: 'Takvim ve Randevular — RehberNot',
      tasks: 'Çalışmalar ve Ödevler — RehberNot',
      program: '2026–2027 Yıllık Plan — RehberNot',
    };
    const isVerified = Boolean(store.user && store.emailVerified);
    if (!isVerified && !previewEntered) {
      document.title = 'RehberNot — Veliköy OSB MTAL Rehberlik ve Danışma Servisi';
    } else {
      document.title = titles[currentView];
    }
  }, [currentView, selectedStudent, store.user, store.emailVerified, previewEntered]);

  const selectedStudentMeetings = useMemo(
    () =>
      selectedStudentId
        ? store.meetings.filter((m) => m.studentId === selectedStudentId)
        : [],
    [store.meetings, selectedStudentId]
  );

  const sidebarStudentCount =
    store.isDemoMode && store.students.length === 4 ? 24 : store.students.length;
  const sidebarWeeklyMeetings =
    store.isDemoMode && store.students.length === 4
      ? 6
      : store.meetings.filter((m) => m.meetingDate >= '2026-12-15').length;

  const openNewMeeting = (studentId?: string) => {
    setPreselectedMeetingStudentId(studentId);
    setCurrentView('newMeeting');
  };

  const openStudentDetail = (studentId: string) => {
    setSelectedStudentId(studentId);
    setCurrentView('studentDetail');
  };

  const handleReturnToLogin = () => {
    store.clearAuthError();
    setPreviewEntered(false);
  };

  const handleSignOutToLogin = async () => {
    await store.handleSignOut();
    setSelectedStudentId(null);
    setCurrentView('students');
    setPreviewEntered(false);
  };

  // Boot state while Firebase checks active session
  if (!store.authReady) {
    return (
      <div className="min-h-screen w-full bg-light-surface flex flex-col items-center justify-center gap-gutter-md p-gutter-xl">
        <BrandLogo sizeClass="w-14 h-14" />
        <p className="font-headline text-title-md font-semibold text-light-primary">
          RehberNot yükleniyor...
        </p>
      </div>
    );
  }

  // Full-screen login gate (shown on initial load when signed out or awaiting email verification)
  const isVerifiedUser = Boolean(store.user && store.emailVerified);
  if (!isVerifiedUser && (!previewEntered || Boolean(store.user && !store.emailVerified))) {
    return (
      <LoginScreen
        user={store.user}
        emailVerified={store.emailVerified}
        authError={store.authError}
        onClearError={store.clearAuthError}
        onEnterPreview={() => {
          store.clearAuthError();
          setPreviewEntered(true);
        }}
        onEmailSignIn={store.handleEmailSignIn}
        onEmailRegister={store.handleEmailRegister}
        onResetPassword={store.handleResetPassword}
        onResendVerification={store.handleResendVerification}
        onRefreshVerification={store.handleRefreshVerification}
        onGoogleSignIn={store.handleSignIn}
        onSignOut={handleSignOutToLogin}
      />
    );
  }

  if (currentView === 'newMeeting') {
    return (
      <NewMeetingView
        students={store.students}
        initialStudentId={preselectedMeetingStudentId}
        onCancel={() =>
          setCurrentView(selectedStudent ? 'studentDetail' : 'students')
        }
        onSave={async (input) => {
          const savedStudentId = await store.addMeeting(input);
          setSelectedStudentId(savedStudentId);
          setTimeout(() => setCurrentView('studentDetail'), 500);
          return savedStudentId;
        }}
      />
    );
  }

  return (
    <AppShell
      currentView={currentView}
      onNavigate={(view) => {
        if (view !== 'studentDetail') setSelectedStudentId(null);
        setCurrentView(view);
      }}
      onNewMeeting={() => openNewMeeting(selectedStudent?.id)}
      onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      studentCount={sidebarStudentCount}
      weeklyMeetingsCount={sidebarWeeklyMeetings}
      user={store.user}
      authLoading={!store.authReady}
      onSignIn={handleReturnToLogin}
      onSignOut={() => void handleSignOutToLogin()}
    >
      {store.authError && (
        <div
          role="alert"
          className="mx-page-margin lg:mx-gutter-xl mt-gutter-md rounded-md bg-light-error-container text-light-on-error-container px-gutter-lg py-gutter-sm font-label text-label-sm"
        >
          {store.authError}
        </div>
      )}

      {currentView === 'students' && (
        <StudentsView
          students={store.students}
          meetings={store.meetings}
          loading={store.loadingData}
          isDemoMode={store.isDemoMode}
          hasUser={isVerifiedUser}
          onSelectStudent={openStudentDetail}
          onNewMeetingForStudent={(id) => openNewMeeting(id)}
          onSeedStarterData={store.seedStarterData}
          onSignIn={handleReturnToLogin}
        />
      )}

      {currentView === 'studentDetail' && selectedStudent && (
        <StudentDetailView
          student={selectedStudent}
          meetings={selectedStudentMeetings}
          onBack={() => setCurrentView('students')}
          onAddMeeting={() => openNewMeeting(selectedStudent.id)}
          onDeleteMeeting={store.deleteMeeting}
        />
      )}

      {currentView === 'calendar' && (
        <CalendarView
          appointments={store.appointments}
          students={store.students}
          completedProgramIds={completedProgramIds}
          onSelectStudent={openStudentDetail}
          onToggleProgramItem={handleToggleProgramItem}
          onOpenProgram={() => setCurrentView('program')}
          onAddAppointment={store.addAppointment}
        />
      )}

      {currentView === 'tasks' && (
        <TasksView
          tasks={store.tasks}
          students={store.students}
          onToggleTask={store.toggleTaskStatus}
          onAddTask={store.addStudyTask}
          onSelectStudent={openStudentDetail}
        />
      )}

      {currentView === 'program' && (
        <AnnualProgramView
          completedIds={completedProgramIds}
          onToggleItem={handleToggleProgramItem}
          onResetDefaults={handleResetProgramDefaults}
        />
      )}

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        students={store.students}
        onNavigate={(view) => {
          if (view !== 'studentDetail') setSelectedStudentId(null);
          setCurrentView(view);
        }}
        onNewMeeting={() => openNewMeeting(selectedStudent?.id)}
        onSelectStudent={openStudentDetail}
      />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RehberNotApp />
      <OfflineIndicator />
    </ErrorBoundary>
  );
}
