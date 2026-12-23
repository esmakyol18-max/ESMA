import { FormEvent, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lightbulb, UserPlus } from 'lucide-react';
import { RiskLevel, Student, TODAY_ISO, TopicKey } from '../types';
import { CreateMeetingInput } from '../hooks/useRehberStore';
import { formatFullDateWithYear } from '../lib/formatters';
import { BrandLogo } from './BrandLogo';

interface NewMeetingViewProps {
  students: Student[];
  initialStudentId?: string;
  onCancel: () => void;
  onSave: (input: CreateMeetingInput) => Promise<string>;
}

const TOPICS: { id: TopicKey; label: string }[] = [
  { id: 'akademik', label: 'Akademik başarı' },
  { id: 'ailevi', label: 'Ailevi sorunlar' },
  { id: 'devamsizlik', label: 'Devamsızlık' },
  { id: 'sosyal', label: 'Sosyal uyum' },
];

const RISKS: { id: RiskLevel; label: string; activeClass: string }[] = [
  {
    id: 'low',
    label: 'Düşük risk',
    activeClass: 'bg-light-primary text-light-on-primary border-light-primary',
  },
  {
    id: 'medium',
    label: 'Orta risk',
    activeClass:
      'bg-light-secondary-container text-light-on-secondary-container border-light-secondary',
  },
  {
    id: 'high',
    label: 'Yüksek risk',
    activeClass:
      'bg-light-error-container text-light-on-error-container border-light-error',
  },
];

export function NewMeetingView({
  students,
  initialStudentId,
  onCancel,
  onSave,
}: NewMeetingViewProps) {
  const defaultStudent =
    initialStudentId && students.some((s) => s.id === initialStudentId)
      ? initialStudentId
      : students[0]?.id ?? '';

  const [isNewStudent, setIsNewStudent] = useState(students.length === 0);
  const [studentId, setStudentId] = useState(defaultStudent);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('12-B');
  const [newStudentTrack, setNewStudentTrack] = useState('Eşit Ağırlık');
  const [newStudentParent, setNewStudentParent] = useState('');

  const [meetingDate, setMeetingDate] = useState(TODAY_ISO);
  const [meetingTime, setMeetingTime] = useState('14:00');
  const [topic, setTopic] = useState<TopicKey>('akademik');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('medium');
  const [discussedNotes, setDiscussedNotes] = useState('');
  const [workDone, setWorkDone] = useState('');
  const [nextTip, setNextTip] = useState('');
  const [parentFollowUp, setParentFollowUp] = useState(false);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isNewStudent && !newStudentName.trim()) {
      setErrorMsg('Lütfen yeni öğrencinin ad soyad bilgisini girin.');
      return;
    }
    if (!isNewStudent && !studentId) {
      setErrorMsg('Lütfen bir öğrenci seçin.');
      return;
    }
    if (!discussedNotes.trim()) {
      setErrorMsg('Lütfen görüşmede konuşulan notları girin.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        studentId,
        isNewStudent,
        newStudentName,
        newStudentClass,
        newStudentTrack,
        newStudentParent,
        topic,
        riskLevel,
        meetingDate,
        meetingTime,
        discussedNotes,
        workDone,
        nextTip,
        parentFollowUp,
      });
      setSavedBanner(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Kayıt sırasında bir hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col">
      {/* Focused Task Flow Top Bar */}
      <header className="sticky top-0 z-20 bg-light-primary text-light-on-primary px-page-margin lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-light-primary-container text-light-on-primary-container hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-md font-semibold">Öğrencilere dön</span>
          </button>

          <div className="flex items-center gap-gutter-md min-w-0">
            <BrandLogo sizeClass="w-10 h-10 hidden sm:block" />
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-sm text-light-surface-variant truncate">
                Veliköy OSB MTAL · Rehberlik Servisi
              </span>
              <h1 className="font-headline text-title-lg font-semibold text-light-on-primary truncate">
                Yeni görüşme notu ekle
              </h1>
            </div>
          </div>
        </div>

        <span className="hidden sm:inline font-mono text-mono-md text-light-surface-variant tabular-nums shrink-0">
          {formatFullDateWithYear(meetingDate)}
        </span>
      </header>

      {/* Centered Two-Column Form Layout */}
      <main className="w-full max-w-5xl mx-auto px-page-margin lg:px-gutter-xl py-gutter-xl flex-1">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
        >
          {/* Left Column: Primary Meeting Notes (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
              <h2 className="font-headline text-headline-md font-semibold text-light-on-surface">
                Görüşme detayları
              </h2>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="discussed-notes-web"
                  className="font-label text-label-md font-semibold text-light-primary"
                >
                  Görüşmede konuşulanlar ve sorun
                </label>
                <textarea
                  id="discussed-notes-web"
                  rows={4}
                  required
                  value={discussedNotes}
                  onChange={(e) => setDiscussedNotes(e.target.value)}
                  placeholder="Öğrencinin paylaştığı temel konu, duygu durumu ve görüşme sırasındaki gözlemler..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="work-done-web"
                  className="font-label text-label-md font-semibold text-light-secondary"
                >
                  Yapılan çalışma
                </label>
                <textarea
                  id="work-done-web"
                  rows={4}
                  value={workDone}
                  onChange={(e) => setWorkDone(e.target.value)}
                  placeholder="Görüşmede uygulanan teknik, verilen çalışma planı veya yapılan yönlendirme..."
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </div>
            </section>

            {/* Yeni Oturum İpucu */}
            <section className="bg-light-secondary-container border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <Lightbulb
                  className="w-5 h-5 text-light-on-secondary-container shrink-0"
                  aria-hidden="true"
                />
                <label
                  htmlFor="next-tip-web"
                  className="font-headline text-title-md font-semibold text-light-on-secondary-container"
                >
                  Yeni oturum ipucu
                </label>
              </div>
              <p className="font-body text-body-sm text-light-on-secondary-container">
                Bir sonraki görüşmede öğrenciye sorulacak kontrol sorusu veya takip edilecek adım:
              </p>
              <textarea
                id="next-tip-web"
                rows={2}
                value={nextTip}
                onChange={(e) => setNextTip(e.target.value)}
                placeholder="Örn: Son 4 günün uyku saatlerini sor ve nefes egzersizinin işe yarayıp yaramadığını değerlendir..."
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
              />
            </section>
          </div>

          {/* Right Column: Student, Topic, Risk & Save Actions (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
              {/* Student Selection or Create New */}
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <label
                    htmlFor="student-select-web"
                    className="font-label text-label-md font-semibold text-light-on-surface"
                  >
                    Öğrenci seçimi
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsNewStudent((v) => !v)}
                    className="inline-flex items-center gap-gutter-xs font-label text-label-sm font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isNewStudent ? 'Kayıtlı seç' : 'Yeni öğrenci'}</span>
                  </button>
                </div>

                {!isNewStudent ? (
                  <select
                    id="student-select-web"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} · {s.gradeClass}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex flex-col gap-gutter-sm bg-light-surface-container-low rounded-md p-gutter-md">
                    <input
                      type="text"
                      placeholder="Öğrenci ad soyad"
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-gutter-sm">
                      <input
                        type="text"
                        placeholder="Sınıf (ör. 11-B)"
                        value={newStudentClass}
                        onChange={(e) => setNewStudentClass(e.target.value)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Alan"
                        value={newStudentTrack}
                        onChange={(e) => setNewStudentTrack(e.target.value)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Veli ad soyad (opsiyonel)"
                      value={newStudentParent}
                      onChange={(e) => setNewStudentParent(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="meeting-date-web"
                    className="font-label text-label-md font-semibold text-light-on-surface"
                  >
                    Tarih
                  </label>
                  <input
                    id="meeting-date-web"
                    type="date"
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="meeting-time-web"
                    className="font-label text-label-md font-semibold text-light-on-surface"
                  >
                    Saat
                  </label>
                  <input
                    id="meeting-time-web"
                    type="time"
                    value={meetingTime}
                    onChange={(e) => setMeetingTime(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Topic Selector */}
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md font-semibold text-light-on-surface">
                  Görüşme konusu
                </span>
                <div className="flex flex-wrap gap-gutter-sm" role="group" aria-label="Görüşme konusu seçimi">
                  {TOPICS.map((t) => {
                    const active = topic === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTopic(t.id)}
                        className={`px-gutter-md py-gutter-sm rounded-full transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container'
                        }`}
                      >
                        <span className="font-label text-label-md font-semibold">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Risk Level Selector */}
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md font-semibold text-light-on-surface">
                  Risk seviyesi
                </span>
                <div className="grid grid-cols-3 gap-gutter-sm" role="group" aria-label="Risk seviyesi seçimi">
                  {RISKS.map((r) => {
                    const active = riskLevel === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setRiskLevel(r.id)}
                        className={`py-gutter-sm px-gutter-sm rounded-md border transition-colors duration-150 cursor-pointer ${
                          active
                            ? r.activeClass
                            : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container'
                        }`}
                      >
                        <span className="font-label text-label-sm font-semibold">{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Parent follow-up toggle */}
              <label className="flex items-center gap-gutter-sm cursor-pointer pt-gutter-xs">
                <input
                  type="checkbox"
                  checked={parentFollowUp}
                  onChange={(e) => setParentFollowUp(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface">
                  Veli ile takip görüşmesi planlansın
                </span>
              </label>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-md bg-light-error-container text-light-on-error-container p-gutter-md font-label text-label-sm"
                >
                  {errorMsg}
                </div>
              )}

              {savedBanner && (
                <div
                  role="status"
                  className="flex items-center gap-gutter-sm rounded-md bg-light-tertiary-container text-light-on-tertiary-container p-gutter-md"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md font-semibold">
                    Görüşme notu kaydedildi.
                  </span>
                </div>
              )}

              <div className="flex items-center justify-end gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-gutter-lg py-gutter-md rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
                >
                  <span className="font-label text-label-lg font-semibold">Vazgeç</span>
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <span className="font-label text-label-lg font-semibold">
                    {saving ? 'Kaydediliyor...' : 'Görüşmeyi kaydet'}
                  </span>
                </button>
              </div>
            </section>
          </div>
        </form>
      </main>
    </div>
  );
}
