import { useState } from 'react';
import { ArrowLeft, Lightbulb, Plus, Trash2 } from 'lucide-react';
import { Meeting, RISK_META, Student, TOPIC_META } from '../types';
import { formatRelativeOrShortDate } from '../lib/formatters';

interface StudentDetailViewProps {
  student: Student;
  meetings: Meeting[];
  onBack: () => void;
  onAddMeeting: () => void;
  onDeleteMeeting: (meeting: Meeting) => Promise<void>;
}

export function StudentDetailView({
  student,
  meetings,
  onBack,
  onAddMeeting,
  onDeleteMeeting,
}: StudentDetailViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const riskMeta = RISK_META[student.riskLevel];
  const avatarBg =
    student.topic === 'akademik'
      ? 'bg-light-tertiary-container text-light-on-tertiary-container'
      : student.topic === 'ailevi' || student.topic === 'devamsizlik'
      ? 'bg-light-secondary-container text-light-on-secondary-container'
      : 'bg-light-primary-container text-light-on-primary-container';

  return (
    <div className="flex flex-col min-w-0">
      {/* Contextual Header */}
      <header className="sticky top-0 z-10 bg-light-surface border-b border-light-outline-variant px-page-margin lg:px-gutter-xl py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Öğrenci listesine dön"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="flex flex-col min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg font-semibold text-light-on-surface">
                {student.fullName}
              </h1>
              <span
                role="status"
                className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-medium ${riskMeta.badgeClass}`}
              >
                {riskMeta.detailLabel}
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
              {student.gradeClass} · {TOPIC_META[student.topic].label} ·{' '}
              {student.totalMeetings} görüşme
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAddMeeting}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-label text-label-lg font-semibold">
            Bu öğrenciye görüşme ekle
          </span>
        </button>
      </header>

      {/* Two-Column Student Detail & Timeline */}
      <main className="px-page-margin lg:px-gutter-xl py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Column: Student Info & Next Session Tip */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${avatarBg}`}
              >
                <span className="font-headline text-title-lg font-semibold">
                  {student.initials}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md font-semibold text-light-on-surface">
                  Öğrenci profili
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Sınıf: {student.gradeClass} · Alan: {student.track}
                </span>
              </div>
            </div>

            <div className="h-px bg-light-outline-variant" />

            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Veli
                </span>
                <span className="font-label text-label-md font-semibold text-light-on-surface">
                  {student.parentName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Toplam görüşme
                </span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {student.totalMeetings} oturum
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Sonraki randevu
                </span>
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {student.nextAppointmentLabel}
                </span>
              </div>
            </div>
          </section>

          <section className="bg-light-secondary-container border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <Lightbulb
                className="w-5 h-5 text-light-on-secondary-container shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-headline text-title-md font-semibold text-light-on-secondary-container">
                Yeni oturum ipucu
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface">
              {student.latestTip ||
                'Bir sonraki görüşme için takip sorusu veya gözlem notu ekleyebilirsiniz.'}
            </p>
          </section>
        </div>

        {/* Right Column: Full Session Timeline */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md font-semibold text-light-on-surface">
              Görüşme geçmişi
            </h2>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {meetings.length} kayıt gösteriliyor
            </span>
          </div>

          {meetings.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <p className="font-title text-title-md font-semibold text-light-on-surface">
                Henüz görüşme notu eklenmemiş
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Bu öğrenci için ilk görüşme kaydını oluşturmak üzere üstteki butonu kullanın.
              </p>
            </div>
          ) : (
            meetings.map((meeting, idx) => (
              <article
                key={meeting.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
              >
                <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm font-medium ${
                        idx === 0
                          ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                          : 'bg-light-surface-container-low text-light-on-surface-variant'
                      }`}
                    >
                      {meeting.topicBadgeLabel}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {meeting.sessionType === 'veli' ? 'Veli görüşmesi' : 'Bireysel görüşme'}
                    </span>
                  </div>

                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                      {formatRelativeOrShortDate(meeting.meetingDate)} · {meeting.meetingTime}
                    </span>
                    {confirmDeleteId === meeting.id ? (
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteMeeting(meeting);
                            setConfirmDeleteId(null);
                          }}
                          className="px-gutter-sm py-gutter-xs rounded-sm bg-light-error text-light-on-error font-label text-label-sm cursor-pointer"
                        >
                          Sil
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-gutter-sm py-gutter-xs rounded-sm bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm cursor-pointer"
                        >
                          İptal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label="Görüşme notunu sil"
                        onClick={() => setConfirmDeleteId(meeting.id)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </header>

                <div className="flex flex-col gap-gutter-sm bg-light-surface-container-low rounded-md p-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm font-semibold text-light-primary">
                      Görüşmede konuşulan
                    </span>
                    <p className="font-body text-body-md text-light-on-surface">
                      {meeting.discussedNotes}
                    </p>
                  </div>
                  <div className="h-px bg-light-outline-variant" />
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm font-semibold text-light-secondary">
                      Yapılan çalışma
                    </span>
                    <p className="font-body text-body-md text-light-on-surface">
                      {meeting.workDone || 'Çalışma notu girilmedi.'}
                    </p>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
