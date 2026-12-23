import { useMemo, useState } from 'react';
import { AppView } from './types';
import { useRehberStore } from './hooks/useRehberStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { StudentsView } from './components/StudentsView';
import { StudentDetailView } from './components/StudentDetailView';
import { NewMeetingView } from './components/NewMeetingView';
import { CalendarView } from './components/CalendarView';
import { TasksView } from './components/TasksView';

function RehberNotApp() {
  const store = useRehberStore();
  const [currentView, setCurrentView] = useState<AppView>('students');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [preselectedMeetingStudentId, setPreselectedMeetingStudentId] = useState<
    string | undefined
  >(undefined);

  const selectedStudent = useMemo(
    () => store.students.find((s) => s.id === selectedStudentId) ?? null,
    [store.students, selectedStudentId]
  );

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
      studentCount={sidebarStudentCount}
      weeklyMeetingsCount={sidebarWeeklyMeetings}
      user={store.user}
      authLoading={!store.authReady}
      onSignIn={() => void store.handleSignIn()}
      onSignOut={() => void store.handleSignOut()}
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
          hasUser={Boolean(store.user)}
          onSelectStudent={openStudentDetail}
          onNewMeetingForStudent={(id) => openNewMeeting(id)}
          onSeedStarterData={store.seedStarterData}
          onSignIn={() => void store.handleSignIn()}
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
          annualPlan={store.annualPlan}
          students={store.students}
          onSelectStudent={openStudentDetail}
          onTogglePlanItem={store.toggleAnnualPlanItem}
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
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RehberNotApp />
    </ErrorBoundary>
  );
}
