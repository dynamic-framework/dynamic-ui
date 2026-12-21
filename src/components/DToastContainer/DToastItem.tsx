import { useEffect } from 'react';
import classNames from 'classnames';
import { resolveValue } from 'react-hot-toast/headless';

import type { Toast } from 'react-hot-toast/headless';
import type { ToastPause } from './useToastPause';

type Props = {
  /** Live toast, as react-hot-toast keeps it in its store. */
  toast: Toast;
  /** Shared pause of the auto-dismiss delays of the container. */
  pause: ToastPause;
};

/**
 * @internal
 * Wrapper of a single toast. It owns the enter and exit animations, declared
 * in `_d-toast-container.scss`, and restores the pointer events the container
 * drops, so only the toast itself is clickable.
 *
 * While the pointer is over the toast, or the focus is inside it, it holds the
 * auto-dismiss delays of the container, and it releases them when it unmounts:
 * a toast removed under the pointer gets no `mouseleave`.
 */
export default function DToastItem(
  {
    toast,
    pause,
  }: Props,
) {
  const { hold, release } = pause;
  const hoverOwner = `${toast.id}:hover`;
  const focusOwner = `${toast.id}:focus`;

  useEffect(() => () => {
    release(hoverOwner);
    release(focusOwner);
  }, [release, hoverOwner, focusOwner]);

  return (
    <div
      className={classNames('d-toast-item', toast.className, {
        'd-toast-item-exit': !toast.visible,
      })}
      style={toast.style}
      data-toast-id={toast.id}
      onMouseEnter={() => hold(hoverOwner)}
      onMouseLeave={() => release(hoverOwner)}
      onFocus={() => hold(focusOwner)}
      onBlur={() => release(focusOwner)}
    >
      {resolveValue(toast.message, toast)}
    </div>
  );
}
