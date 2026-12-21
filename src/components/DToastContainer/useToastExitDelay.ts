import { useEffect, useState } from 'react';

import type { RefObject } from 'react';

import { PREFIX_BS } from '../config';

/**
 * Exit duration of `.d-toast-item` in `_d-toast-container.scss`, used while
 * the stylesheet cannot be read: the document does not carry it, or the
 * environment computes no styles, as in jsdom.
 */
export const DEFAULT_TOAST_EXIT_DELAY = 300;

/** `300ms` or `.3s` as milliseconds; `undefined` when it is neither. */
function parseCssDuration(value: string) {
  const time = value.trim();
  const amount = Number.parseFloat(time);
  if (Number.isNaN(amount)) {
    return undefined;
  }
  return time.endsWith('ms') ? amount : amount * 1000;
}

/**
 * @internal
 * Reads how long the exit animation of a toast lasts from the stylesheet, so
 * the `removeDelay` the container gives react-hot-toast follows the theme
 * instead of a number written twice.
 *
 * It is the fallback: `DToastItem` removes the toast as soon as its animation
 * ends. It only governs a toast whose animation never runs — a hidden tab, a
 * document without the stylesheet of the package.
 *
 * @param ref - Ref of the container, where the custom property is declared.
 */
export default function useToastExitDelay(ref: RefObject<HTMLElement | null>) {
  const [delay, setDelay] = useState(DEFAULT_TOAST_EXIT_DELAY);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const parsed = parseCssDuration(
      getComputedStyle(element).getPropertyValue(`--${PREFIX_BS}toast-item-animation-duration`),
    );
    if (parsed !== undefined) {
      setDelay(parsed);
    }
  }, [ref]);

  return delay;
}
