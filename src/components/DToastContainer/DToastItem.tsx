import classNames from 'classnames';

import type { DToastEntry, DToastPosition } from './types';

type Props = {
  /** Live record of the toast, as the store keeps it. */
  toast: DToastEntry;
  /** Position already resolved against the container default. */
  position: DToastPosition;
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
    position,
    onPause,
    onResume,
  }: Props,
) {
  const {
    id,
    render,
    visible,
    duration,
    createdAt,
    className,
    style,
  } = toast;

  return (
    <div
      className={classNames('d-toast-item', className, {
        'd-toast-item-exit': !visible,
      })}
      style={style}
      data-toast-id={id}
      onMouseEnter={onPause}
      onMouseLeave={onResume}
      onFocus={onPause}
      onBlur={onResume}
    >
      {render({
        id,
        visible,
        position,
        duration,
        createdAt,
      })}
    </div>
  );
}
