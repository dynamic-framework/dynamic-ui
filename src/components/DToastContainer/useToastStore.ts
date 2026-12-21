import { useSyncExternalStore } from 'react';

import toastStore from './toastStore';

import type { DToastDefaultOptions, DToastEntry } from './types';

/**
 * @internal
 * Subscribes `DToastContainer` to the toast store and exposes the handlers
 * that hold the auto-dismiss delays while the user reads a toast.
 *
 * @param defaultOptions - Defaults the container applies to every toast.
 * @returns the live toasts, newest first, and the pause / resume handlers.
 */
export default function useToastStore(defaultOptions?: DToastDefaultOptions) {
  const toasts = useSyncExternalStore<readonly DToastEntry[]>(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getServerSnapshot,
  );

  // The store resolves the duration of a toast when it is created, so the
  // container publishes its defaults while it renders: an effect would run
  // after the mount effects of its children, and a toast dispatched there
  // would already have been created with the wrong duration. The write is
  // idempotent, so repeating it on every render costs nothing.
  toastStore.setDefaults(defaultOptions ?? {});

  return {
    toasts,
    pause: toastStore.pause,
    resume: toastStore.resume,
  };
}
