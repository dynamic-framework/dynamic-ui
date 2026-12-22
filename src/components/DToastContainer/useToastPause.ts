import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';

/**
 * Pause of the auto-dismiss delays, shared by every toast of a container.
 * An owner is one reason to keep the delays held: the pointer over a toast,
 * or the focus inside it.
 */
export type ToastPause = {
  /** Holds the delays for `owner`. The first owner pauses the store. */
  hold: (owner: string) => void;
  /** Releases `owner`. The last one to leave resumes the store. */
  release: (owner: string) => void;
};

/**
 * @internal
 * Turns the single pause of react-hot-toast into a count of owners.
 *
 * Hover and focus overlap — the pointer leaves a toast while its close button
 * still has the focus, or moves to the next toast — and a toast can be removed
 * under the pointer, with no `mouseleave` to follow. Counting the owners means
 * the store resumes only when the last one leaves, and never stays paused: the
 * item releases its owners when it unmounts, and the container releases what is
 * left when it does.
 *
 * @param startPause - `startPause` handler of `useToaster`.
 * @param endPause - `endPause` handler of `useToaster`.
 */
export default function useToastPause(
  startPause: () => void,
  endPause: () => void,
): ToastPause {
  const owners = useRef(new Set<string>());
  // `endPause` changes identity whenever the store pauses, so it is read from a
  // ref: `hold` and `release` stay the same functions for the whole life of the
  // container, and the effect that releases an item does not run on a re-render.
  const handlers = useRef({ startPause, endPause });

  useEffect(() => {
    handlers.current = { startPause, endPause };
  }, [startPause, endPause]);

  useEffect(() => () => {
    if (owners.current.size > 0) {
      owners.current.clear();
      handlers.current.endPause();
    }
  }, []);

  const hold = useCallback((owner: string) => {
    if (owners.current.size === 0) {
      handlers.current.startPause();
    }
    owners.current.add(owner);
  }, []);

  const release = useCallback((owner: string) => {
    if (!owners.current.delete(owner) || owners.current.size > 0) {
      return;
    }
    handlers.current.endPause();
  }, []);

  return useMemo(() => ({ hold, release }), [hold, release]);
}
