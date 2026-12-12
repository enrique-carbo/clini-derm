import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

type UpdateServiceWorker = (reloadPage?: boolean) => Promise<void>;

let applyUpdate: UpdateServiceWorker | null = null;

export interface ServiceWorkerUpdateState {
  needRefresh: boolean;
  offlineReady: boolean;
  update: () => Promise<void>;
  dismissUpdate: () => void;
  dismissOfflineReady: () => void;
}

/**
 * Registers the service worker in `prompt` mode: new versions are never
 * applied behind the clinician's back. Reloading is safe because the active
 * draft is persisted by the store.
 */
export function useServiceWorkerUpdate(): ServiceWorkerUpdateState {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    applyUpdate = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onOfflineReady() {
        setOfflineReady(true);
      },
    });

    return () => {
      applyUpdate = null;
    };
  }, []);

  return {
    needRefresh,
    offlineReady,
    update: async () => {
      await applyUpdate?.(true);
    },
    dismissUpdate: () => setNeedRefresh(false),
    dismissOfflineReady: () => setOfflineReady(false),
  };
}
