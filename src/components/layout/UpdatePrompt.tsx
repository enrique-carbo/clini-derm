import { RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useServiceWorkerUpdate } from '../../hooks/useServiceWorkerUpdate';
import { Button } from '../ui/Button';

export function UpdatePrompt() {
  const { t } = useTranslation('common');
  const {
    needRefresh,
    offlineReady,
    update,
    dismissUpdate,
    dismissOfflineReady,
  } = useServiceWorkerUpdate();

  if (!needRefresh && !offlineReady) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-4 left-4 z-[60] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 text-[var(--text-primary)] sm:left-auto sm:w-[360px] lg:bottom-5 lg:right-5"
    >
      <div className="flex items-start gap-3">
        {needRefresh ? (
          <RefreshCw
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
            aria-hidden="true"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {needRefresh ? t('app.updateTitle') : t('app.offlineReadyTitle')}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {needRefresh ? t('app.updateBody') : t('app.offlineReadyBody')}
          </p>
          <div className="mt-3 flex justify-end gap-2">
            {needRefresh ? (
              <>
                <Button variant="ghost" size="sm" onClick={dismissUpdate}>
                  {t('app.updateLater')}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void update()}
                >
                  {t('app.updateNow')}
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={dismissOfflineReady}
              >
                {t('app.close')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
