import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let displayMessage = error.message;
    try {
      const parsed = JSON.parse(error.message) as { error?: string; path?: string };
      if (parsed && parsed.error) {
        displayMessage = `Veri işlemi başarısız oldu (${parsed.path ?? 'bilinmiyor'}): ${parsed.error}`;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: displayMessage };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('RehberNot ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface text-light-on-surface flex items-center justify-center p-gutter-xl">
          <div className="max-w-md w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-md text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Beklenmeyen bir hata oluştu
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant break-words">
              {this.state.message || 'Lütfen sayfayı yenileyerek tekrar deneyin.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mx-auto inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Sayfayı yenile</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
