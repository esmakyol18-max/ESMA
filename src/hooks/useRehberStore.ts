import { useCallback, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AnnualPlanItem,
  Appointment,
  AppointmentType,
  BLUEPRINT_LIMITS,
  DEFAULT_STATUS_BY_RISK,
  Meeting,
  RiskLevel,
  SessionType,
  Student,
  StudyTask,
  TaskStatus,
  TODAY_ISO,
  TOPIC_META,
  TopicKey,
} from '../types';
import {
  INITIAL_ANNUAL_PLAN,
  INITIAL_APPOINTMENTS,
  INITIAL_MEETINGS,
  INITIAL_STUDENTS,
  INITIAL_TASKS,
} from '../data/seedData';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from '../lib/firebase';
import {
  clampStr,
  formatRelativeOrShortDate,
  getInitials,
  slugifyId,
} from '../lib/formatters';

export interface CreateMeetingInput {
  studentId: string;
  isNewStudent?: boolean;
  newStudentName?: string;
  newStudentClass?: string;
  newStudentTrack?: string;
  newStudentParent?: string;
  topic: TopicKey;
  riskLevel: RiskLevel;
  meetingDate: string;
  meetingTime: string;
  discussedNotes: string;
  workDone: string;
  nextTip: string;
  parentFollowUp: boolean;
}

export interface CreateTaskInput {
  studentId: string;
  title: string;
  description: string;
  status: TaskStatus;
  nextCheckLabel: string;
}

export interface CreateAppointmentInput {
  studentId: string;
  appointmentType: AppointmentType;
  date: string;
  time: string;
  summary: string;
  tip: string;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function sanitizeDate(d: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : TODAY_ISO;
}

function sanitizeTime(t: string): string {
  return /^\d{2}:\d{2}$/.test(t) ? t : '14:00';
}

function mapAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta adresi veya şifre hatalı. Lütfen kontrol edin.';
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi girin.';
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi ile zaten bir hesap kayıtlı.';
    case 'auth/weak-password':
      return 'Şifre çok zayıf. En az 6 karakter kullanın.';
    case 'auth/operation-not-allowed':
      return 'E-posta ve şifre ile giriş henüz Firebase Console üzerinden etkinleştirilmemiş. Şimdilik Google ile giriş yapabilirsiniz.';
    case 'auth/unauthorized-domain':
      return 'Bu alan adı Firebase Authorized Domains listesinde ekli değil. Firebase Console üzerinden alan adını ekleyin.';
    case 'auth/too-many-requests':
      return 'Çok fazla başarısız deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.';
    case 'auth/network-request-failed':
      return 'Bağlantı hatası oluştu. İnternet bağlantınızı kontrol edin.';
    case 'auth/popup-closed-by-user':
      return '';
    default:
      return 'Giriş işlemi tamamlanamadı. Lütfen tekrar deneyin.';
  }
}

export function useRehberStore() {
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [meetings, setMeetings] = useState<Meeting[]>(INITIAL_MEETINGS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [tasks, setTasks] = useState<StudyTask[]>(INITIAL_TASKS);
  const [annualPlan, setAnnualPlan] = useState<AnnualPlanItem[]>(INITIAL_ANNUAL_PLAN);

  const isCloudReady = Boolean(user && emailVerified);
  const isDemoMode = !isCloudReady;

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setEmailVerified(Boolean(nextUser?.emailVerified));
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadCloudData = useCallback(async (uid: string) => {
    setLoadingData(true);
    try {
      const [sSnap, mSnap, aSnap, tSnap, pSnap] = await Promise.all([
        getDocs(query(collection(db, 'students'), where('ownerId', '==', uid), limit(100))).catch(
          (e) => handleFirestoreError(e, OperationType.LIST, 'students')
        ),
        getDocs(query(collection(db, 'meetings'), where('ownerId', '==', uid), limit(100))).catch(
          (e) => handleFirestoreError(e, OperationType.LIST, 'meetings')
        ),
        getDocs(
          query(collection(db, 'appointments'), where('ownerId', '==', uid), limit(100))
        ).catch((e) => handleFirestoreError(e, OperationType.LIST, 'appointments')),
        getDocs(query(collection(db, 'studyTasks'), where('ownerId', '==', uid), limit(100))).catch(
          (e) => handleFirestoreError(e, OperationType.LIST, 'studyTasks')
        ),
        getDocs(
          query(collection(db, 'annualPlanItems'), where('ownerId', '==', uid), limit(50))
        ).catch((e) => handleFirestoreError(e, OperationType.LIST, 'annualPlanItems')),
      ]);

      const loadedStudents: Student[] = sSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Student, 'id'>),
      }));
      const loadedMeetings: Meeting[] = mSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Meeting, 'id'>) }))
        .sort((a, b) =>
          `${b.meetingDate} ${b.meetingTime}`.localeCompare(`${a.meetingDate} ${a.meetingTime}`)
        );
      const loadedAppointments: Appointment[] = aSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Appointment, 'id'>) }))
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
      const loadedTasks: StudyTask[] = tSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<StudyTask, 'id'>),
      }));
      const loadedPlan: AnnualPlanItem[] = pSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<AnnualPlanItem, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);

      setStudents(loadedStudents);
      setMeetings(loadedMeetings);
      setAppointments(loadedAppointments);
      setTasks(loadedTasks);
      setAnnualPlan(loadedPlan);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (user && emailVerified) {
      void loadCloudData(user.uid);
    } else {
      setStudents(INITIAL_STUDENTS);
      setMeetings(INITIAL_MEETINGS);
      setAppointments(INITIAL_APPOINTMENTS);
      setTasks(INITIAL_TASKS);
      setAnnualPlan(INITIAL_ANNUAL_PLAN);
    }
  }, [authReady, user, emailVerified, loadCloudData]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const handleSignIn = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      const message = mapAuthError(err);
      if (message) setAuthError(message);
      return false;
    }
  }, []);

  const handleEmailSignIn = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (!cred.user.emailVerified) {
          setAuthError(
            'E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzdaki doğrulama bağlantısına tıklayın.'
          );
          return false;
        }
        return true;
      } catch (err) {
        const message = mapAuthError(err);
        if (message) setAuthError(message);
        return false;
      }
    },
    []
  );

  const handleEmailRegister = useCallback(
    async (fullName: string, email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: fullName.slice(0, 80) });
        await sendEmailVerification(cred.user);
        setUser(auth.currentUser);
        return true;
      } catch (err) {
        const message = mapAuthError(err);
        if (message) setAuthError(message);
        return false;
      }
    },
    []
  );

  const handleResetPassword = useCallback(async (email: string): Promise<boolean> => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (err) {
      const message = mapAuthError(err);
      if (message) setAuthError(message);
      return false;
    }
  }, []);

  const handleResendVerification = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    if (!auth.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch (err) {
      const message = mapAuthError(err);
      if (message) setAuthError(message);
      return false;
    }
  }, []);

  const handleRefreshVerification = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    if (!auth.currentUser) return false;
    try {
      await auth.currentUser.reload();
      const refreshed = auth.currentUser;
      setUser(refreshed);
      const isNowVerified = Boolean(refreshed?.emailVerified);
      setEmailVerified(isNowVerified);
      if (refreshed && isNowVerified) {
        await refreshed.getIdToken(true);
        await loadCloudData(refreshed.uid);
        return true;
      }
      return false;
    } catch (err) {
      const message = mapAuthError(err);
      if (message) setAuthError(message);
      return false;
    }
  }, [loadCloudData]);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
  }, []);

  // Explicit one-click starter data loader (strictly <= 10 docs for quota efficiency)
  const seedStarterData = useCallback(async () => {
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const batch = writeBatch(db);
    const now = serverTimestamp();

    const sampleStudents = INITIAL_STUDENTS.slice(0, 4);
    for (const s of sampleStudents) {
      const ref = doc(db, 'students', `${uid.slice(0, 6)}-${s.id}`);
      batch.set(ref, {
        ownerId: uid,
        fullName: s.fullName,
        initials: s.initials,
        gradeClass: s.gradeClass,
        track: s.track,
        parentName: s.parentName,
        topic: s.topic,
        secondaryTopics: s.secondaryTopics,
        riskLevel: s.riskLevel,
        statusLabel: s.statusLabel,
        totalMeetings: s.totalMeetings,
        lastMeetingDate: s.lastMeetingDate,
        lastMeetingTime: s.lastMeetingTime,
        nextAppointmentLabel: s.nextAppointmentLabel,
        latestDiscussed: s.latestDiscussed,
        latestWorkDone: s.latestWorkDone,
        latestTip: s.latestTip,
        createdAt: now,
        updatedAt: now,
      });
    }

    const prefix = uid.slice(0, 6);
    const starterMeetings = INITIAL_MEETINGS.slice(0, 3);
    for (const m of starterMeetings) {
      const ref = doc(db, 'meetings', `${prefix}-${m.id}`);
      batch.set(ref, {
        ownerId: uid,
        studentId: `${prefix}-${m.studentId}`,
        studentName: m.studentName,
        gradeClass: m.gradeClass,
        topic: m.topic,
        topicBadgeLabel: m.topicBadgeLabel,
        sessionType: m.sessionType,
        riskLevel: m.riskLevel,
        meetingDate: m.meetingDate,
        meetingTime: m.meetingTime,
        discussedNotes: m.discussedNotes,
        workDone: m.workDone,
        nextTip: m.nextTip,
        parentFollowUp: m.parentFollowUp,
        createdAt: now,
        updatedAt: now,
      });
    }

    const starterApp = INITIAL_APPOINTMENTS[2]; // Mert Demir & Velisi
    batch.set(doc(db, 'appointments', `${prefix}-${starterApp.id}`), {
      ownerId: uid,
      studentId: `${prefix}-${starterApp.studentId}`,
      studentName: starterApp.studentName,
      gradeClass: starterApp.gradeClass,
      topicLabel: starterApp.topicLabel,
      appointmentType: starterApp.appointmentType,
      date: starterApp.date,
      time: starterApp.time,
      summary: starterApp.summary,
      tip: starterApp.tip,
      completed: false,
      createdAt: now,
      updatedAt: now,
    });

    const starterTask = INITIAL_TASKS[0]; // Elif Kaya
    batch.set(doc(db, 'studyTasks', `${prefix}-${starterTask.id}`), {
      ownerId: uid,
      studentId: `${prefix}-${starterTask.studentId}`,
      studentName: starterTask.studentName,
      gradeClass: starterTask.gradeClass,
      topicLabel: starterTask.topicLabel,
      title: starterTask.title,
      description: starterTask.description,
      status: starterTask.status,
      nextCheckLabel: starterTask.nextCheckLabel,
      createdAt: now,
      updatedAt: now,
    });

    const starterPlan = INITIAL_ANNUAL_PLAN[0];
    batch.set(doc(db, 'annualPlanItems', `${prefix}-${starterPlan.id}`), {
      ownerId: uid,
      title: starterPlan.title,
      dateLabel: starterPlan.dateLabel,
      completed: starterPlan.completed,
      sortOrder: starterPlan.sortOrder,
      createdAt: now,
      updatedAt: now,
    });

    try {
      await batch.commit();
      await loadCloudData(uid);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seedStarterData');
    }
  }, [user, loadCloudData]);

  const addMeeting = useCallback(
    async (input: CreateMeetingInput): Promise<string> => {
      const safeDate = sanitizeDate(input.meetingDate);
      const safeTime = sanitizeTime(input.meetingTime);
      const discussed = clampStr(input.discussedNotes, BLUEPRINT_LIMITS.discussedNotesMax) || 'Görüşme kaydı oluşturuldu.';
      const workDone = clampStr(input.workDone, BLUEPRINT_LIMITS.workDoneMax);
      const nextTip = clampStr(input.nextTip, BLUEPRINT_LIMITS.nextTipMax);
      const statusLabel = input.parentFollowUp
        ? 'Veli aranacak'
        : DEFAULT_STATUS_BY_RISK[input.riskLevel];
      const sessionType: SessionType = input.parentFollowUp ? 'veli' : 'bireysel';
      const topicBadgeLabel = clampStr(TOPIC_META[input.topic].label, BLUEPRINT_LIMITS.topicBadgeMax);

      let targetStudent: Student | undefined;
      let newStudentCreated = false;

      if (input.isNewStudent && input.newStudentName?.trim()) {
        const cleanName = clampStr(input.newStudentName, BLUEPRINT_LIMITS.fullNameMax);
        const cleanClass = clampStr(input.newStudentClass || '9-A', BLUEPRINT_LIMITS.gradeClassMax);
        const newId = `${slugifyId(cleanName) || 'ogrenci'}-${Date.now().toString(36).slice(-4)}`;
        targetStudent = {
          id: newId,
          ownerId: user?.uid ?? 'demo-preview',
          fullName: cleanName,
          initials: clampStr(getInitials(cleanName), BLUEPRINT_LIMITS.initialsMax),
          gradeClass: cleanClass,
          track: clampStr(input.newStudentTrack || 'Genel', BLUEPRINT_LIMITS.trackMax),
          parentName: clampStr(input.newStudentParent || 'Belirtilmedi', BLUEPRINT_LIMITS.parentNameMax),
          topic: input.topic,
          secondaryTopics: [],
          riskLevel: input.riskLevel,
          statusLabel,
          totalMeetings: 1,
          lastMeetingDate: safeDate,
          lastMeetingTime: safeTime,
          nextAppointmentLabel: input.parentFollowUp ? 'Veli takibi' : 'Planlanmadı',
          latestDiscussed: clampStr(discussed, BLUEPRINT_LIMITS.latestDiscussedMax),
          latestWorkDone: clampStr(workDone || 'Görüşme notu kaydedildi.', BLUEPRINT_LIMITS.latestWorkDoneMax),
          latestTip: clampStr(nextTip, BLUEPRINT_LIMITS.latestTipMax),
        };
        newStudentCreated = true;
      } else {
        targetStudent = students.find((s) => s.id === input.studentId);
      }

      if (!targetStudent) {
        throw new Error('Lütfen geçerli bir öğrenci seçin.');
      }

      const meetingId = makeDocId('mtg');
      const newMeeting: Meeting = {
        id: meetingId,
        ownerId: user?.uid ?? 'demo-preview',
        studentId: targetStudent.id,
        studentName: targetStudent.fullName,
        gradeClass: targetStudent.gradeClass,
        topic: input.topic,
        topicBadgeLabel,
        sessionType,
        riskLevel: input.riskLevel,
        meetingDate: safeDate,
        meetingTime: safeTime,
        discussedNotes: discussed,
        workDone,
        nextTip,
        parentFollowUp: input.parentFollowUp,
      };

      const updatedStudent: Student = newStudentCreated
        ? targetStudent
        : {
            ...targetStudent,
            topic: input.topic,
            riskLevel: input.riskLevel,
            statusLabel,
            totalMeetings: targetStudent.totalMeetings + 1,
            lastMeetingDate: safeDate,
            lastMeetingTime: safeTime,
            latestDiscussed: clampStr(discussed, BLUEPRINT_LIMITS.latestDiscussedMax),
            latestWorkDone: clampStr(
              workDone || targetStudent.latestWorkDone,
              BLUEPRINT_LIMITS.latestWorkDoneMax
            ),
            latestTip: clampStr(nextTip || targetStudent.latestTip, BLUEPRINT_LIMITS.latestTipMax),
            nextAppointmentLabel: input.parentFollowUp
              ? `${formatRelativeOrShortDate(safeDate)} · Veli`
              : targetStudent.nextAppointmentLabel,
          };

      let followUpAppointment: Appointment | null = null;
      if (input.parentFollowUp) {
        followUpAppointment = {
          id: makeDocId('app'),
          ownerId: user?.uid ?? 'demo-preview',
          studentId: updatedStudent.id,
          studentName: `${updatedStudent.fullName} & Velisi`,
          gradeClass: updatedStudent.gradeClass,
          topicLabel: TOPIC_META[input.topic].label,
          appointmentType: 'veli',
          date: safeDate,
          time: safeTime,
          summary: clampStr(discussed, BLUEPRINT_LIMITS.appointmentSummaryMax),
          tip: clampStr(nextTip, BLUEPRINT_LIMITS.appointmentTipMax),
          completed: false,
        };
      }

      if (isCloudReady && user) {
        const batch = writeBatch(db);
        const now = serverTimestamp();
        const studentRef = doc(db, 'students', updatedStudent.id);

        if (newStudentCreated) {
          batch.set(studentRef, {
            ownerId: user.uid,
            fullName: updatedStudent.fullName,
            initials: updatedStudent.initials,
            gradeClass: updatedStudent.gradeClass,
            track: updatedStudent.track,
            parentName: updatedStudent.parentName,
            topic: updatedStudent.topic,
            secondaryTopics: updatedStudent.secondaryTopics,
            riskLevel: updatedStudent.riskLevel,
            statusLabel: updatedStudent.statusLabel,
            totalMeetings: updatedStudent.totalMeetings,
            lastMeetingDate: updatedStudent.lastMeetingDate,
            lastMeetingTime: updatedStudent.lastMeetingTime,
            nextAppointmentLabel: updatedStudent.nextAppointmentLabel,
            latestDiscussed: updatedStudent.latestDiscussed,
            latestWorkDone: updatedStudent.latestWorkDone,
            latestTip: updatedStudent.latestTip,
            createdAt: now,
            updatedAt: now,
          });
        } else {
          batch.update(studentRef, {
            topic: updatedStudent.topic,
            secondaryTopics: updatedStudent.secondaryTopics,
            riskLevel: updatedStudent.riskLevel,
            statusLabel: updatedStudent.statusLabel,
            totalMeetings: updatedStudent.totalMeetings,
            lastMeetingDate: updatedStudent.lastMeetingDate,
            lastMeetingTime: updatedStudent.lastMeetingTime,
            nextAppointmentLabel: updatedStudent.nextAppointmentLabel,
            latestDiscussed: updatedStudent.latestDiscussed,
            latestWorkDone: updatedStudent.latestWorkDone,
            latestTip: updatedStudent.latestTip,
            updatedAt: now,
          });
        }

        batch.set(doc(db, 'meetings', newMeeting.id), {
          ownerId: user.uid,
          studentId: newMeeting.studentId,
          studentName: newMeeting.studentName,
          gradeClass: newMeeting.gradeClass,
          topic: newMeeting.topic,
          topicBadgeLabel: newMeeting.topicBadgeLabel,
          sessionType: newMeeting.sessionType,
          riskLevel: newMeeting.riskLevel,
          meetingDate: newMeeting.meetingDate,
          meetingTime: newMeeting.meetingTime,
          discussedNotes: newMeeting.discussedNotes,
          workDone: newMeeting.workDone,
          nextTip: newMeeting.nextTip,
          parentFollowUp: newMeeting.parentFollowUp,
          createdAt: now,
          updatedAt: now,
        });

        if (followUpAppointment) {
          batch.set(doc(db, 'appointments', followUpAppointment.id), {
            ownerId: user.uid,
            studentId: followUpAppointment.studentId,
            studentName: followUpAppointment.studentName,
            gradeClass: followUpAppointment.gradeClass,
            topicLabel: followUpAppointment.topicLabel,
            appointmentType: followUpAppointment.appointmentType,
            date: followUpAppointment.date,
            time: followUpAppointment.time,
            summary: followUpAppointment.summary,
            tip: followUpAppointment.tip,
            completed: false,
            createdAt: now,
            updatedAt: now,
          });
        }

        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'meetings');
        }
      }

      setStudents((prev) =>
        newStudentCreated
          ? [updatedStudent, ...prev]
          : prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
      );
      setMeetings((prev) =>
        [newMeeting, ...prev].sort((a, b) =>
          `${b.meetingDate} ${b.meetingTime}`.localeCompare(`${a.meetingDate} ${a.meetingTime}`)
        )
      );
      if (followUpAppointment) {
        setAppointments((prev) =>
          [...prev, followUpAppointment!].sort((a, b) =>
            `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
          )
        );
      }

      return updatedStudent.id;
    },
    [students, user, isCloudReady]
  );

  const deleteMeeting = useCallback(
    async (meeting: Meeting) => {
      if (isCloudReady && user) {
        try {
          await deleteDoc(doc(db, 'meetings', meeting.id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `meetings/${meeting.id}`);
        }
      }
      setMeetings((prev) => prev.filter((m) => m.id !== meeting.id));
    },
    [user, isCloudReady]
  );

  const toggleTaskStatus = useCallback(
    async (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;
      const nextStatus: TaskStatus =
        target.status === 'tamamlandi'
          ? target.topicLabel === 'Ailevi sorunlar'
            ? 'veli'
            : 'devam'
          : 'tamamlandi';

      if (isCloudReady && user) {
        try {
          await updateDoc(doc(db, 'studyTasks', taskId), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `studyTasks/${taskId}`);
        }
      }
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
      );
    },
    [tasks, user, isCloudReady]
  );

  const addStudyTask = useCallback(
    async (input: CreateTaskInput) => {
      const student = students.find((s) => s.id === input.studentId);
      if (!student) return;
      const id = makeDocId('task');
      const task: StudyTask = {
        id,
        ownerId: user?.uid ?? 'demo-preview',
        studentId: student.id,
        studentName: student.fullName,
        gradeClass: student.gradeClass,
        topicLabel: TOPIC_META[student.topic].label,
        title: clampStr(input.title, BLUEPRINT_LIMITS.taskTitleMax),
        description: clampStr(input.description, BLUEPRINT_LIMITS.taskDescriptionMax),
        status: input.status,
        nextCheckLabel: clampStr(input.nextCheckLabel || 'Planlanmadı', BLUEPRINT_LIMITS.taskNextCheckMax),
      };

      if (isCloudReady && user) {
        try {
          await setDoc(doc(db, 'studyTasks', id), {
            ownerId: user.uid,
            studentId: task.studentId,
            studentName: task.studentName,
            gradeClass: task.gradeClass,
            topicLabel: task.topicLabel,
            title: task.title,
            description: task.description,
            status: task.status,
            nextCheckLabel: task.nextCheckLabel,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `studyTasks/${id}`);
        }
      }
      setTasks((prev) => [task, ...prev]);
    },
    [students, user, isCloudReady]
  );

  const addAppointment = useCallback(
    async (input: CreateAppointmentInput) => {
      const student = students.find((s) => s.id === input.studentId);
      if (!student) return;
      const id = makeDocId('app');
      const app: Appointment = {
        id,
        ownerId: user?.uid ?? 'demo-preview',
        studentId: student.id,
        studentName:
          input.appointmentType === 'veli' ? `${student.fullName} & Velisi` : student.fullName,
        gradeClass: student.gradeClass,
        topicLabel: TOPIC_META[student.topic].label,
        appointmentType: input.appointmentType,
        date: sanitizeDate(input.date),
        time: sanitizeTime(input.time),
        summary: clampStr(input.summary, BLUEPRINT_LIMITS.appointmentSummaryMax),
        tip: clampStr(input.tip, BLUEPRINT_LIMITS.appointmentTipMax),
        completed: false,
      };

      if (isCloudReady && user) {
        try {
          await setDoc(doc(db, 'appointments', id), {
            ownerId: user.uid,
            studentId: app.studentId,
            studentName: app.studentName,
            gradeClass: app.gradeClass,
            topicLabel: app.topicLabel,
            appointmentType: app.appointmentType,
            date: app.date,
            time: app.time,
            summary: app.summary,
            tip: app.tip,
            completed: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `appointments/${id}`);
        }
      }
      setAppointments((prev) =>
        [...prev, app].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
      );
    },
    [students, user, isCloudReady]
  );

  const toggleAnnualPlanItem = useCallback(
    async (itemId: string) => {
      const target = annualPlan.find((p) => p.id === itemId);
      if (!target) return;
      const nextCompleted = !target.completed;

      if (isCloudReady && user) {
        try {
          await updateDoc(doc(db, 'annualPlanItems', itemId), {
            completed: nextCompleted,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `annualPlanItems/${itemId}`);
        }
      }
      setAnnualPlan((prev) =>
        prev.map((p) => (p.id === itemId ? { ...p, completed: nextCompleted } : p))
      );
    },
    [annualPlan, user, isCloudReady]
  );

  return {
    user,
    emailVerified,
    authReady,
    loadingData,
    authError,
    isDemoMode,
    students,
    meetings,
    appointments,
    tasks,
    annualPlan,
    handleSignIn,
    handleEmailSignIn,
    handleEmailRegister,
    handleResetPassword,
    handleResendVerification,
    handleRefreshVerification,
    clearAuthError,
    handleSignOut,
    seedStarterData,
    addMeeting,
    deleteMeeting,
    toggleTaskStatus,
    addStudyTask,
    addAppointment,
    toggleAnnualPlanItem,
  };
}
