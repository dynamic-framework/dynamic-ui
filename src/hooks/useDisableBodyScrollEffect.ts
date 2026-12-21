import { useEffect } from 'react';

/**
 * How many overlays are holding the body scroll right now. It is a module
 * counter and not component state because several overlays — the portal stack
 * and the confirm modal container — write to the same `document.body`: the
 * scroll comes back when the last one lets go, not when the first one does.
 */
let lockCount = 0;

/**
 * Whether the lock is already applied. The scrollbar compensation is measured
 * once and kept: with `overflow: hidden` in place the scrollbar is gone, so
 * measuring again yields 0 and the page behind would jump sideways. It also
 * covers reopening while an unlock is still pending.
 */
let isLocked = false;

let observer: MutationObserver | undefined;
let timer: number | undefined;

/** How long to wait before looking again for the panels on their way out. */
const UNLOCK_RETRY_MS = 300;

/** Give up after this many looks and unlock anyway, rather than never. */
const UNLOCK_MAX_RETRIES = 4;

function clearPendingUnlock() {
  observer?.disconnect();
  observer = undefined;
  if (timer) {
    window.clearTimeout(timer);
    timer = undefined;
  }
}

function lock() {
  if (isLocked) {
    return;
  }
  const { clientWidth } = document.documentElement;
  const { innerWidth } = window;
  const scrollbarWidth = clientWidth ? innerWidth - clientWidth : 0;
  document.body.style.overflow = 'hidden';
  document.body.style.paddingRight = `${Math.max(0, scrollbarWidth)}px`;
  isLocked = true;
}

function unlock() {
  document.body.style.overflow = 'unset';
  document.body.style.paddingRight = '0px';
  isLocked = false;
}

/**
 * Gives the scroll back once every portal element is gone, so that it does not
 * come back mid exit animation. Each step checks the counter again: an overlay
 * that opens while this is pending keeps the lock.
 */
function scheduleUnlock(retries = 0) {
  clearPendingUnlock();

  if (lockCount > 0) {
    return;
  }

  if (!document.querySelector('.portal')) {
    unlock();
    return;
  }

  observer = new MutationObserver(() => {
    if (lockCount > 0) {
      clearPendingUnlock();
      return;
    }
    if (!document.querySelector('.portal')) {
      unlock();
      clearPendingUnlock();
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Fallback in case the observer misses changes. It looks again instead of
  // letting go blindly: an exit animation can outlast this wait, and giving
  // the scroll back mid animation brings the scrollbar — and a sideways jump
  // of the page behind — while the panel is still on screen.
  timer = window.setTimeout(() => {
    clearPendingUnlock();
    if (retries < UNLOCK_MAX_RETRIES) {
      scheduleUnlock(retries + 1);
      return;
    }
    if (lockCount === 0) {
      unlock();
    }
  }, UNLOCK_RETRY_MS);
}

/**
 * Holds the body scroll while an overlay is open, with the padding that makes
 * up for the scrollbar so the page behind does not shift.
 *
 * Holders are counted across every caller: the scroll comes back when the last
 * one lets go, and not before, so overlays stacked on top of each other do not
 * cut each other short. The release waits for the portal elements to leave the
 * document, so it does not land mid exit animation.
 *
 * @param disable - Whether this caller needs the scroll held.
 */
export default function useDisableBodyScrollEffect(disable: boolean) {
  useEffect(() => {
    if (!disable) {
      // Nothing of ours is holding it: this is also what restores the scroll
      // for a caller that renders with `disable` already false.
      if (lockCount === 0) {
        scheduleUnlock();
      }
      return undefined;
    }

    lockCount += 1;
    clearPendingUnlock();
    lock();

    // Runs on unmount too, so an overlay that leaves with its lock still held
    // does not keep the page locked for good.
    return () => {
      lockCount -= 1;
      if (lockCount === 0) {
        scheduleUnlock();
      }
    };
  }, [disable]);
}
