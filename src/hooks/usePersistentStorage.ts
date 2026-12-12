import { useEffect, useState } from 'react';

export type PersistentStorageState =
  | 'unknown'
  | 'granted'
  | 'denied'
  | 'unsupported';

/**
 * Best-effort request for persistent storage. Without it, browsers may evict
 * IndexedDB data under storage pressure, which for an offline-first clinical
 * app would mean losing the local database. The browser decides whether to
 * grant it, so the resolved state is surfaced to the UI.
 */
export function usePersistentStorage(): PersistentStorageState {
  const [state, setState] = useState<PersistentStorageState>('unknown');

  useEffect(() => {
    let cancelled = false;
    const storage = navigator.storage;

    if (!storage?.persist) {
      setState('unsupported');
      return;
    }

    void (async () => {
      try {
        const granted =
          (await storage.persisted()) || (await storage.persist());
        if (!cancelled) setState(granted ? 'granted' : 'denied');
      } catch {
        if (!cancelled) setState('unsupported');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
