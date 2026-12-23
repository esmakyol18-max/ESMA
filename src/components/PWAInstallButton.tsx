import { useState } from 'react';
import { Download, Monitor, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        title="Uygulamayı masaüstüne kur"
        className={`inline-flex items-center justify-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-primary hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-colors cursor-pointer whitespace-nowrap ${
          compact ? 'px-gutter-sm py-1 text-label-sm font-semibold' : 'px-gutter-md py-1.5 font-label text-label-sm font-semibold'
        }`}
      >
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>Masaüstüne kur</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl shadow-xl flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-light-on-primary shrink-0">
                  <Monitor className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="pwa-guide-title"
                    className="font-headline text-title-lg font-semibold text-light-on-surface"
                  >
                    Masaüstü uygulaması olarak kur
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    RehberNot&apos;u bağımsız pencere olarak başlatın
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Kapat"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="flex flex-col gap-gutter-sm font-body text-body-sm text-light-on-surface list-decimal list-inside">
                <li>Safari araç çubuğundaki <strong>Paylaş</strong> simgesine dokunun.</li>
                <li>Listede <strong>Ana Ekrana Ekle</strong> seçeneğini seçin.</li>
                <li><strong>Ekle</strong> diyerek RehberNot&apos;u uygulama gibi açın.</li>
              </ol>
            ) : (
              <div className="flex flex-col gap-gutter-sm font-body text-body-sm text-light-on-surface">
                <div className="rounded-md bg-light-surface-container-low p-gutter-md flex flex-col gap-1">
                  <span className="font-label text-label-sm font-semibold text-light-primary">
                    Google Chrome / Microsoft Edge (Windows, macOS, Linux)
                  </span>
                  <p className="text-light-on-surface-variant">
                    Önce uygulamayı kendi tarayıcı sekmesinde açın; ardından adres çubuğunun sağındaki{' '}
                    <strong className="text-light-on-surface">Yükle</strong> simgesine veya{' '}
                    <strong className="text-light-on-surface">Menü → Kaydet ve paylaş → Sayfayı uygulama olarak yükle</strong>{' '}
                    seçeneğine tıklayın.
                  </p>
                </div>
                <div className="rounded-md bg-light-surface-container-low p-gutter-md flex flex-col gap-1">
                  <span className="font-label text-label-sm font-semibold text-light-primary">
                    macOS Safari
                  </span>
                  <p className="text-light-on-surface-variant">
                    Üst menüden <strong className="text-light-on-surface">Dosya → Dock&apos;a Ekle</strong>{' '}
                    seçeneğiyle masaüstü kısayolu oluşturabilirsiniz.
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-gutter-xs">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
