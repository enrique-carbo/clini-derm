import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import i18n from '../../lib/i18n';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

type Translate = (key: string, fallback: string) => string;

// The error boundary can render before lazy i18n namespaces are ready, so keep
// static fallbacks to avoid showing raw keys on the recovery screen.
const translate: Translate = (key, fallback) => {
  const value = i18n.t(key);
  return value === key ? fallback : value;
};

/**
 * Last line of defence against render errors. Keeps the user informed instead
 * of showing a blank screen; saved data and the persisted draft survive reload.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--surface-base)] p-6 text-[var(--text-primary)]">
        <div className="flex max-w-md flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6">
          <h1 className="text-lg font-semibold">
            {translate('app.errorTitle', 'Se produjo un error')}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {translate(
              'app.errorBody',
              'Los datos guardados y el borrador en curso se conservan en este dispositivo. Vuelve a cargar para recuperarlos.'
            )}
          </p>
          <div className="flex justify-end pt-1">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={this.handleReload}
            >
              {translate('app.errorReload', 'Recargar aplicación')}
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
