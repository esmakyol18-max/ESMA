export type TopicKey = 'akademik' | 'ailevi' | 'devamsizlik' | 'sosyal';
export type RiskLevel = 'low' | 'medium' | 'high';
export type SessionType = 'bireysel' | 'veli';
export type AppointmentType = 'ogrenci' | 'veli';
export type TaskStatus = 'devam' | 'veli' | 'tamamlandi';

export type AppView = 'students' | 'calendar' | 'tasks' | 'program' | 'studentDetail' | 'newMeeting';

export const BLUEPRINT_LIMITS = {
  fullNameMax: 100,
  initialsMax: 4,
  gradeClassMax: 20,
  trackMax: 40,
  parentNameMax: 100,
  statusLabelMax: 40,
  topicBadgeMax: 40,
  topicLabelMax: 60,
  nextAppointmentMax: 40,
  latestDiscussedMax: 600,
  latestWorkDoneMax: 600,
  latestTipMax: 400,
  discussedNotesMax: 2000,
  workDoneMax: 2000,
  nextTipMax: 1000,
  appointmentSummaryMax: 600,
  appointmentTipMax: 400,
  taskTitleMax: 160,
  taskDescriptionMax: 600,
  taskNextCheckMax: 60,
  planTitleMax: 200,
  planDateLabelMax: 60,
  secondaryTopicsMax: 4,
} as const;

export interface Student {
  id: string;
  ownerId: string;
  fullName: string;
  initials: string;
  gradeClass: string;
  track: string;
  parentName: string;
  topic: TopicKey;
  secondaryTopics: TopicKey[];
  riskLevel: RiskLevel;
  statusLabel: string;
  totalMeetings: number;
  lastMeetingDate: string; // YYYY-MM-DD
  lastMeetingTime: string; // HH:mm
  nextAppointmentLabel: string;
  latestDiscussed: string;
  latestWorkDone: string;
  latestTip: string;
}

export interface Meeting {
  id: string;
  ownerId: string;
  studentId: string;
  studentName: string;
  gradeClass: string;
  topic: TopicKey;
  topicBadgeLabel: string;
  sessionType: SessionType;
  riskLevel: RiskLevel;
  meetingDate: string; // YYYY-MM-DD
  meetingTime: string; // HH:mm
  discussedNotes: string;
  workDone: string;
  nextTip: string;
  parentFollowUp: boolean;
}

export interface Appointment {
  id: string;
  ownerId: string;
  studentId: string;
  studentName: string;
  gradeClass: string;
  topicLabel: string;
  appointmentType: AppointmentType;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  summary: string;
  tip: string;
  completed: boolean;
}

export interface StudyTask {
  id: string;
  ownerId: string;
  studentId: string;
  studentName: string;
  gradeClass: string;
  topicLabel: string;
  title: string;
  description: string;
  status: TaskStatus;
  nextCheckLabel: string;
}

export interface AnnualPlanItem {
  id: string;
  ownerId: string;
  title: string;
  dateLabel: string;
  completed: boolean;
  sortOrder: number;
}

export const TODAY_ISO = '2026-12-22';

export const TOPIC_META: Record<
  TopicKey,
  { label: string; shortLabel: string; iconBg: string; iconText: string }
> = {
  akademik: {
    label: 'Akademik başarı',
    shortLabel: 'Akademik başarı',
    iconBg: 'bg-light-tertiary-container',
    iconText: 'text-light-on-tertiary-container',
  },
  ailevi: {
    label: 'Ailevi sorunlar',
    shortLabel: 'Ailevi sorunlar',
    iconBg: 'bg-light-secondary-container',
    iconText: 'text-light-on-secondary-container',
  },
  devamsizlik: {
    label: 'Devamsızlık',
    shortLabel: 'Devamsızlık',
    iconBg: 'bg-light-error-container',
    iconText: 'text-light-on-error-container',
  },
  sosyal: {
    label: 'Sosyal uyum',
    shortLabel: 'Sosyal uyum',
    iconBg: 'bg-light-primary-container',
    iconText: 'text-light-on-primary-container',
  },
};

export const RISK_META: Record<
  RiskLevel,
  { label: string; detailLabel: string; badgeClass: string }
> = {
  high: {
    label: 'Yüksek risk',
    detailLabel: 'Yüksek risk · Takip gerekli',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
  },
  medium: {
    label: 'Orta risk',
    detailLabel: 'Orta risk · Düzenli takip',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  low: {
    label: 'Düşük risk',
    detailLabel: 'Düşük risk · Olumlu ilerleme',
    badgeClass: 'bg-light-surface-container-low text-light-primary',
  },
};

export const DEFAULT_STATUS_BY_RISK: Record<RiskLevel, string> = {
  high: 'Takip gerekli',
  medium: 'Takip düzenli',
  low: 'Olumlu ilerleme',
};
