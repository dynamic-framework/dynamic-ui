import { useCallback, useRef } from 'react';
import { useConfirmModalStore } from '../components/DConfirmModal/confirmModalStore';
import type { UseConfirmModalConfig, UseConfirmModalReturn } from '../components/DConfirmModal/types';

// Re-export types for convenience
export type {
  ConfirmModalColor,
  CriticalConfirmConfig,
  UseConfirmModalConfig,
  UseConfirmModalReturn,
} from '../components/DConfirmModal/types';

/**
 * Hook to display a confirmation modal.
 *
 * Renders into the portal node specified by `DConfirmModalContainer` (typically `#d-portal`).
 * The confirm modal floats above the portal stack and handles its own Escape key,
 * preventing interference with underlying modals.
 *
 * Requires both `DContextProvider` wrapping your application AND an explicit
 * `<DConfirmModalContainer nodeId="d-portal" />` mounted in your app.
 *
 * @example
 * function App() {
 *   return (
 *     <DContextProvider>
 *       <YourContent />
 *       <DConfirmModalContainer nodeId="d-portal" />
 *     </DContextProvider>
 *   );
 * }
 *
 * function MyComponent() {
 *   const confirm = useConfirmModal({
 *     title: 'Delete Account',
 *     message: 'This action cannot be undone.',
 *     critical: { code: 'DELETE ACCOUNT' },
 *     onConfirm: async () => { await deleteAccount(); },
 *   });
 *
 *   return <DButton onClick={confirm.open} text="Delete" color="danger" />;
 * }
 */
export default function useConfirmModal(
  config: UseConfirmModalConfig,
): UseConfirmModalReturn {
  const store = useConfirmModalStore();
  const idRef = useRef<string>(`confirm-modal-${Math.random().toString(36).slice(2)}`);
  /**
   * Whether this modal is still open. The entry leaves the store before its
   * exit animation ends, so the dialog stays mounted for a moment with its
   * buttons live: without this, cancelling and then hitting confirm would run
   * `onConfirm` on a modal the user already dismissed.
   */
  const isOpenRef = useRef(false);
  /** Counts openings, so each one renders as a dialog of its own. */
  const sequenceRef = useRef(0);
  /**
   * Whether `onConfirm` is still running. The dialog disables its button while
   * it waits, but that is UI state: this is what keeps the action itself from
   * running twice.
   */
  const isConfirmingRef = useRef(false);

  const close = useCallback(() => {
    if (!isOpenRef.current) {
      return;
    }
    isOpenRef.current = false;
    store.remove(idRef.current);
    queueMicrotask(() => {
      config.onClose?.();
    });
  }, [store, config]);

  /**
   * The dismissal path: a click outside is not a decision, so it is ignored
   * while the confirmation is running. Cancel and the close button keep going
   * through `close`.
   */
  const dismiss = useCallback(() => {
    if (isConfirmingRef.current) {
      return;
    }
    close();
  }, [close]);

  const open = useCallback(() => {
    const handleConfirmAction = async () => {
      if (!isOpenRef.current || isConfirmingRef.current) {
        return;
      }
      isConfirmingRef.current = true;
      try {
        await config.onConfirm();
        isOpenRef.current = false;
        store.remove(idRef.current);
      } catch {
        // Keep modal open on error
      } finally {
        isConfirmingRef.current = false;
      }
    };

    // Remove any existing entry with this id to prevent duplicates on re-entrancy
    store.remove(idRef.current);
    // Only a genuinely new opening gets a new dialog. Calling `open()` on a
    // confirmation that is already up — while `onConfirm` is still running,
    // say — has to reuse the mounted one, or it would come back without its
    // loading state and let the same action run again.
    if (!isOpenRef.current) {
      sequenceRef.current += 1;
    }
    isOpenRef.current = true;

    store.push({
      ...config,
      id: idRef.current,
      sequence: sequenceRef.current,
      onConfirmAction: handleConfirmAction,
      onCloseAction: close,
      onDismissAction: dismiss,
    });
  }, [store, config, close, dismiss]);

  return { open };
}
