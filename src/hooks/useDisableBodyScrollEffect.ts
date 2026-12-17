import { useEffect } from 'react';

/**
 * How many overlays are holding the body scroll right now. It is a module
 * counter and not component state because several overlays — the portal stack
 * and the confirm modal container — write to the same `document.body`: the
 * scroll comes back when the last one lets go, not when the first one does.
 */
let lockCount = 0;

let observer: MutationObserver | undefined;
let timer: number | undefined;

function clearPendingUnlock() {
  observer?.disconnect();
  observer = undefined;
  if (timer) {
    window.clearTimeout(timer);
    timer = undefined;
  }
}

function lock() {
  const { clientWidth } = document.documentElement;
  const { innerWidth } = window;
  const scrollbarWidth = clientWidth ? innerWidth - clientWidth : 0;
  document.body.style.overflow = 'hidden';
  document.body.style.paddingRight = `${Math.max(0, scrollbarWidth)}px`;
}

function unlock() {
  document.body.style.overflow = 'unset';
  document.body.style.paddingRight = '0px';
}

/**
 * Gives the scroll back once every portal element is gone, so that it does not
 * come back mid exit animation. Each step checks the counter again: an overlay
 * that opens while this is pending keeps the lock.
 */
function scheduleUnlock() {
  clearPendingUnlock();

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

  // Fallback in case observer misses changes.
  timer = window.setTimeout(() => {
    if (lockCount === 0) {
      unlock();
    }
    clearPendingUnlock();
  }, 300);
}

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
