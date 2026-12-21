import classNames from 'classnames';
import { resolveValue } from 'react-hot-toast/headless';

import type { Toast } from 'react-hot-toast/headless';

type Props = {
  /** Live toast, as react-hot-toast keeps it in its store. */
  toast: Toast;
  /** Holds the auto-dismiss delays while the toast is hovered or focused. */
  onPause: () => void;
  /** Resumes the auto-dismiss delays. */
  onResume: () => void;
};

/**
 * @internal
 * Wrapper of a single toast. It owns the enter and exit animations, declared
 * in `_d-toast-container.scss`, and restores the pointer events the container
 * drops, so only the toast itself is clickable.
 */
export default function DToastItem(
  {
    toast,
    onPause,
    onResume,
  }: Props,
) {
  return (
    <div
      className={classNames('d-toast-item', toast.className, {
        'd-toast-item-exit': !toast.visible,
      })}
      style={toast.style}
      data-toast-id={toast.id}
      onMouseEnter={onPause}
      onMouseLeave={onResume}
      onFocus={onPause}
      onBlur={onResume}
    >
      {resolveValue(toast.message, toast)}
    </div>
  );
}
