import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import {
  useConfirmModalStore,
  type ConfirmModalEntry,
} from './confirmModalStore';
import DConfirmModalUI from './DConfirmModalUI';
import useDisableBodyScrollEffect from '../../hooks/useDisableBodyScrollEffect';
import useInertBackgroundEffect from '../../hooks/useInertBackgroundEffect';
import getKeyboardFocusableElements from '../../utils/getKeyboardFocusableElements';

type Props = {
  /** ID of the DOM element (portal node) to render the confirm modal into. */
  nodeId: string;
  lockScroll?: boolean;
  staticBackdrop?: boolean;
};

/** Whether the target is the backdrop or the `.modal` layer, never the dialog itself. */
const isOutsideDialog = (target: EventTarget) => (
  target instanceof Element
  && (target.classList.contains('backdrop') || target.classList.contains('modal'))
);

/**
 * Container that renders confirm modals into the specified portal node.
 *
 * Must be explicitly mounted by the user (typically as a sibling of app content
 * within `DContextProvider`). The container floats above the portal stack and
 * intercepts Escape key events to close the top confirm modal without affecting
 * underlying modals or overlays.
 *
 * @example
 * <DContextProvider>
 *   <App />
 *   <DConfirmModalContainer nodeId="d-portal" />
 * </DContextProvider>
 */
export default function DConfirmModalContainer(
  {
    nodeId,
    lockScroll = true,
    staticBackdrop = true,
  }: Props,
) {
  const shouldReduceMotion = useReducedMotion();
  const store = useConfirmModalStore();
  const [entries, setEntries] = useState<ConfirmModalEntry[]>([]);
  // A drag across the edge of the dialog ends in a click on the `.modal` layer.
  const pressTouchedDialogRef = useRef(false);

  useEffect(() => {
    const unsubscribe = store.subscribe((next) => {
      setEntries(next);
    });
    return unsubscribe;
  }, [store]);

  useDisableBodyScrollEffect(lockScroll && entries.length > 0);
  useInertBackgroundEffect(entries.length, nodeId);

  // Capture Escape and Tab for the top confirm modal without affecting the
  // portal stack underneath, which handles both for its own panels. The
  // confirm modal does not go through that stack, so nothing below keeps the
  // focus inside it: its Tab loop targets `#${portalName} > div > div:last-child`,
  // which is the top of the stack and never the confirm modal.
  useEffect((): (() => void) => {
    if (entries.length === 0) {
      return () => {};
    }

    const closeTop = (event: KeyboardEvent) => {
      entries[entries.length - 1].onCloseAction();
      // Prevent the event from reaching other handlers (e.g., DPortalContextProvider)
      event.stopPropagation();
      event.preventDefault();
    };

    const keepFocusInside = (event: KeyboardEvent) => {
      const dialog = document.getElementById(entries[entries.length - 1].id);
      if (!dialog) {
        return;
      }

      const focusableElements = getKeyboardFocusableElements(dialog);
      const active = document.activeElement;
      const takeOver = (target?: HTMLElement) => {
        event.preventDefault();
        event.stopPropagation();
        target?.focus();
      };

      // Nothing to land on: the focus stays on the dialog itself rather than
      // walking out to the page behind.
      if (focusableElements.length === 0) {
        takeOver();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      // Out of the dialog already — a stacked panel below, or `<body>` after
      // the last element handed the focus on.
      if (!dialog.contains(active)) {
        takeOver(first);
        return;
      }
      if (event.shiftKey && active === first) {
        takeOver(last);
        return;
      }
      if (!event.shiftKey && active === last) {
        takeOver(first);
      }
      // Anywhere else inside, including the dialog container itself, is left
      // to the browser and to the Shift+Tab handling in `DModal`.
    };

    const handleKeyCapture = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeTop(event);
        return;
      }
      if (event.key === 'Tab') {
        keepFocusInside(event);
      }
    };

    document.addEventListener('keydown', handleKeyCapture, true);
    return () => {
      document.removeEventListener('keydown', handleKeyCapture, true);
    };
  }, [entries]);

  /**
   * Dismissal by clicking outside, which is off by default.
   *
   * The handler sits on the wrapper of the entry, not on the backdrop: the
   * dialog is a full-screen `position: fixed` layer of its own, so which of
   * the two gets the click depends on their z-index order. Reading the target
   * instead — the backdrop or the `.modal` layer, never anything inside the
   * dialog — keeps the semantics in the component and out of the stylesheet.
   *
   * It is the same rule the portal stack applies in `DPortalContext`.
   */
  const handleOutsideClick = useCallback((
    entry: ConfirmModalEntry,
    event: React.MouseEvent<HTMLDivElement>,
  ) => {
    if (entry.staticBackdrop ?? staticBackdrop) {
      return;
    }
    if (pressTouchedDialogRef.current || !isOutsideDialog(event.target)) {
      return;
    }
    // `onDismissAction` is what ignores the click while `onConfirm` runs; an
    // entry pushed to the store by hand may not carry it.
    (entry.onDismissAction ?? entry.onCloseAction)();
  }, [staticBackdrop]);

  const portalNode = document.getElementById(nodeId);

  if (!portalNode) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {entries.map((entry) => (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <motion.div
          key={entry.id}
          onMouseDown={({ target }) => {
            pressTouchedDialogRef.current = !isOutsideDialog(target);
          }}
          onMouseUp={({ target }) => {
            pressTouchedDialogRef.current ||= !isOutsideDialog(target);
          }}
          onClick={(event) => handleOutsideClick(entry, event)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          // `pointerEvents` is not animated, it lands as soon as the exit
          // starts, and it takes the backdrop out of reach while the dialog
          // animates. It does not reach `.modal-content`, which Bootstrap
          // keeps at `auto` to counteract the `.modal-dialog`: the content of
          // a dialog on its way out still takes clicks and its input is still
          // editable. What that could trigger is guarded in `useConfirmModal`,
          // and the typed value is dropped when the dialog remounts.
          exit={{
            opacity: 0,
            pointerEvents: 'none',
            transition: shouldReduceMotion ? { duration: 0 } : { delay: 0.3 },
          }}
          transition={shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.15, ease: 'linear' }}
        >
          {/*
            No handler of its own: the click is read on the wrapper, which
            sees it whichever of the two layers the z-index order puts on top.
          */}
          <div className="backdrop backdrop-confirm-modal" />
          {/*
            Keyed by opening and not by id: reopening before the exit ends
            reuses the wrapper, which is what cancels the animation, but the
            dialog itself has to come back blank.
          */}
          <DConfirmModalUI
            key={entry.sequence ?? 0}
            entry={entry}
            staticBackdrop={entry.staticBackdrop ?? staticBackdrop}
          />
        </motion.div>
      ))}
    </AnimatePresence>,
    portalNode,
  );
}
