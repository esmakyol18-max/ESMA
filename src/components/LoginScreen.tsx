import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
  User as UserIcon,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

type AuthMode = 'login' | 'register' | 'reset';

interface LoginScreenProps {
  user: User | null;
  emailVerified: boolean;
  authError: string | null;
  onClearError: () => void;
  onEnterPreview: () => void;
  onEmailSignIn: (email: string, password: string) => Promise<boolean>;
  onEmailRegister: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<boolean>;
  onResetPassword: (email: string) => Promise<boolean>;
  onResendVerification: () => Promise<boolean>;
  onRefreshVerification: () => Promise<boolean>;
  onGoogleSignIn: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
}

export function LoginScreen({
  user,
  emailVerified,
  authError,
  onClearError,
  onEnterPreview,
  onEmailSignIn,
  onEmailRegister,
  onResetPassword,
  onResendVerification,
  onRefreshVerification,
  onGoogleSignIn,
  onSignOut,
}: LoginScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const needsVerification = Boolean(user && !emailVerified);
  const displayError = localError || authError;

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setLocalError(null);
    setInfoMessage(null);
    onClearError();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setInfoMessage(null);
    onClearError();

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setLocalError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      try {
        const ok = await onResetPassword(cleanEmail);
        if (ok) {
          setInfoMessage(
            'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi. Lütfen gelen kutunuzu kontrol edin.'
          );
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setLocalError('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setLocalError('Lütfen ad soyad / kullanıcı adınızı girin.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Girilen şifreler birbiriyle eşleşmiyor.');
        return;
      }
      setSubmitting(true);
      try {
        const ok = await onEmailRegister(fullName.trim(), cleanEmail, password);
        if (ok) {
          setPassword('');
          setConfirmPassword('');
          setShowPassword(false);
          setInfoMessage(
            'Hesabınız oluşturuldu ve doğrulama bağlantısı e-posta adresinize gönderildi.'
          );
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onEmailSignIn(cleanEmail, password);
      if (ok) {
        setPassword('');
        setShowPassword(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-light-surface flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <section className="w-full lg:w-[46%] xl:w-[48%] bg-light-primary text-light-on-primary p-gutter-xl lg:p-12 flex flex-col justify-between gap-gutter-xl">
        <div className="flex items-center gap-gutter-md">
          <BrandLogo sizeClass="w-12 h-12" />
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-light-surface-variant">
              Veliköy OSB MTAL
            </span>
            <span className="font-headline text-title-lg font-semibold text-light-on-primary">
              RehberNot · Rehberlik Servisi
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-xl max-w-lg py-gutter-lg lg:py-0">
          <div className="flex flex-col gap-gutter-md">
            <h1
              className="font-headline font-bold text-light-on-primary"
              style={{
                fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
                lineHeight: 1.15,
                textWrap: 'balance',
              }}
            >
              Öğrenci görüşme notları, takvim ve takip tek yerde.
            </h1>
            <p className="font-body text-body-lg text-light-surface-variant/95 leading-relaxed">
              Rehberlik servisi için hazırlanan güvenli çalışma alanıyla görüşme geçmişini düzenli tutun, randevuları planlayın ve oturum ipuçlarını takip edin.
            </p>
          </div>

          <ul className="hidden sm:flex flex-col gap-gutter-md">
            <li className="flex items-start gap-gutter-md">
              <span className="w-9 h-9 rounded-md bg-light-primary-container text-light-surface-variant flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="font-title text-title-md font-semibold text-light-on-primary">
                  Öğrenci ve risk takibi
                </span>
                <span className="font-body text-body-sm text-light-surface-variant/90">
                  Konulara göre gruplanmış kartlar, risk analizi ve geçmiş görüşme akışı.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-gutter-md">
              <span className="w-9 h-9 rounded-md bg-light-primary-container text-light-surface-variant flex items-center justify-center shrink-0">
                <CalendarDays className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="font-title text-title-md font-semibold text-light-on-primary">
                  Takvim ve veli randevuları
                </span>
                <span className="font-body text-body-sm text-light-surface-variant/90">
                  Aylık görünüm, haftalık yoğunluk özeti ve yıllık plan kontrol listesi.
                </span>
              </div>
            </li>
            <li className="flex items-start gap-gutter-md">
              <span className="w-9 h-9 rounded-md bg-light-primary-container text-light-surface-variant flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="font-title text-title-md font-semibold text-light-on-primary">
                  Çalışma ve ödev yönetimi
                </span>
                <span className="font-body text-body-sm text-light-surface-variant/90">
                  Öğrenci egzersizleri, veli takibi gerektiren adımlar ve durum güncellemeleri.
                </span>
              </div>
            </li>
          </ul>
        </div>

        <p className="hidden lg:block font-body text-body-sm text-light-surface-variant/80">
          Veliköy OSB Mesleki ve Teknik Anadolu Lisesi · Rehberlik ve Psikolojik Danışma Servisi
        </p>
      </section>

      {/* Right Login Card Panel */}
      <main className="flex-1 flex items-center justify-center p-page-margin sm:p-gutter-xl lg:p-12">
        <div className="w-full max-w-[440px] flex flex-col gap-gutter-md">
          <div className="flex justify-end">
            <PWAInstallButton compact />
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
            {needsVerification && user ? (
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-headline-lg font-semibold text-light-on-surface">
                    E-posta doğrulaması
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Devam etmek için <strong>{user.email}</strong> adresine gönderilen
                    doğrulama bağlantısına tıklayın.
                  </p>
                </div>

                {displayError && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container text-light-on-error-container p-gutter-md font-label text-label-sm"
                  >
                    {displayError}
                  </div>
                )}

                {infoMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-gutter-sm rounded-md bg-light-surface-container-low text-light-primary p-gutter-md font-label text-label-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{infoMessage}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    setSubmitting(true);
                    setLocalError(null);
                    setInfoMessage(null);
                    try {
                      const verified = await onRefreshVerification();
                      if (!verified) {
                        setInfoMessage(
                          'E-posta henüz doğrulanmamış görünüyor. Gelen kutusu ve spam klasörünü kontrol edin.'
                        );
                      }
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>Doğruladım, devam et</span>
                </button>

                <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={async () => {
                      setSubmitting(true);
                      setLocalError(null);
                      setInfoMessage(null);
                      try {
                        const ok = await onResendVerification();
                        if (ok) {
                          setInfoMessage('Doğrulama e-postası tekrar gönderildi.');
                        }
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                    className="font-label text-label-sm font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    Tekrar gönder
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSignOut();
                      switchMode('login');
                    }}
                    className="font-label text-label-sm font-semibold text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                  >
                    Farklı hesapla giriş yap
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-headline-lg font-semibold text-light-on-surface">
                    {mode === 'login'
                      ? 'Hoş geldiniz'
                      : mode === 'register'
                      ? 'Hesap oluşturun'
                      : 'Şifrenizi sıfırlayın'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {mode === 'login'
                      ? 'Kullanıcı e-postanız ve şifrenizle giriş yapın.'
                      : mode === 'register'
                      ? 'Kendi rehberlik hesabınızı oluşturarak kayıtlarınızı saklayın.'
                      : 'Kayıtlı e-posta adresinize sıfırlama bağlantısı gönderelim.'}
                  </p>
                </div>

                {mode !== 'reset' && (
                  <div
                    className="grid grid-cols-2 gap-1 p-1 bg-light-surface-container-low rounded-full"
                    role="tablist"
                    aria-label="Giriş veya kayıt seçimi"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'login'}
                      onClick={() => switchMode('login')}
                      className={`py-gutter-sm px-gutter-md rounded-full font-label text-label-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        mode === 'login'
                          ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Giriş yap
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'register'}
                      onClick={() => switchMode('register')}
                      className={`py-gutter-sm px-gutter-md rounded-full font-label text-label-md font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        mode === 'register'
                          ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      Kayıt ol
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
                  {mode === 'register' && (
                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="login-fullname"
                        className="font-label text-label-md font-semibold text-light-on-surface"
                      >
                        Ad soyad / Kullanıcı adı
                      </label>
                      <div className="relative flex items-center bg-light-surface-container-low border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors">
                        <UserIcon
                          className="w-[18px] h-[18px] text-light-on-surface-variant mr-gutter-sm shrink-0"
                          aria-hidden="true"
                        />
                        <input
                          id="login-fullname"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Örn: Ayşe Yılmaz"
                          className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-gutter-xs">
                    <label
                      htmlFor="login-email"
                      className="font-label text-label-md font-semibold text-light-on-surface"
                    >
                      Kullanıcı e-postası
                    </label>
                    <div className="relative flex items-center bg-light-surface-container-low border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors">
                      <Mail
                        className="w-[18px] h-[18px] text-light-on-surface-variant mr-gutter-sm shrink-0"
                        aria-hidden="true"
                      />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ornek@okul.k12.tr"
                        className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
                      />
                    </div>
                  </div>

                  {mode !== 'reset' && (
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <label
                          htmlFor="login-password"
                          className="font-label text-label-md font-semibold text-light-on-surface"
                        >
                          Şifre
                        </label>
                        {mode === 'login' && (
                          <button
                            type="button"
                            onClick={() => switchMode('reset')}
                            className="font-label text-label-sm text-light-primary hover:underline cursor-pointer"
                          >
                            Şifremi unuttum
                          </button>
                        )}
                      </div>
                      <div className="relative flex items-center bg-light-surface-container-low border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors">
                        <Lock
                          className="w-[18px] h-[18px] text-light-on-surface-variant mr-gutter-sm shrink-0"
                          aria-hidden="true"
                        />
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="En az 6 karakter"
                          className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((v) => !v)}
                          aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                          className="ml-gutter-sm text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                          ) : (
                            <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === 'register' && (
                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="login-password-confirm"
                        className="font-label text-label-md font-semibold text-light-on-surface"
                      >
                        Şifre tekrar
                      </label>
                      <div className="relative flex items-center bg-light-surface-container-low border border-light-outline-variant rounded-md px-gutter-md py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors">
                        <Lock
                          className="w-[18px] h-[18px] text-light-on-surface-variant mr-gutter-sm shrink-0"
                          aria-hidden="true"
                        />
                        <input
                          id="login-password-confirm"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Şifrenizi tekrar yazın"
                          className="w-full bg-transparent border-none p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
                        />
                      </div>
                    </div>
                  )}

                  {displayError && (
                    <div
                      role="alert"
                      className="rounded-md bg-light-error-container text-light-on-error-container p-gutter-md font-label text-label-sm"
                    >
                      {displayError}
                    </div>
                  )}

                  {infoMessage && (
                    <div
                      role="status"
                      className="flex items-start gap-gutter-sm rounded-md bg-light-surface-container-low text-light-primary p-gutter-md font-label text-label-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{infoMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg font-semibold hover:bg-light-primary-container transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submitting
                      ? 'İşleniyor...'
                      : mode === 'login'
                      ? 'Giriş yap'
                      : mode === 'register'
                      ? 'Hesap oluştur'
                      : 'Sıfırlama bağlantısı gönder'}
                  </button>
                </form>

                {mode === 'reset' ? (
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-center font-label text-label-md font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    Giriş ekranına dön
                  </button>
                ) : (
                  <>
                    <div className="flex items-center gap-gutter-md">
                      <div className="flex-1 h-px bg-light-outline-variant" />
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        veya
                      </span>
                      <div className="flex-1 h-px bg-light-outline-variant" />
                    </div>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={async () => {
                        setSubmitting(true);
                        setLocalError(null);
                        try {
                          await onGoogleSignIn();
                        } finally {
                          setSubmitting(false);
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-md font-semibold hover:bg-light-surface-container-low transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      <span>Google ile devam et</span>
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          {!needsVerification && (
            <button
              type="button"
              onClick={onEnterPreview}
              className="mx-auto inline-flex items-center gap-gutter-xs font-label text-label-md font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              <span>Örnek verilerle uygulamayı önizle</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
