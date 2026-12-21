import {
  useCallback,
} from 'react';
import {
  toast as reactHotToast,
  Renderable,
  Toast,
  ToastPosition,
  ValueFunction,
} from 'react-hot-toast/headless';
import classNames from 'classnames';
import DToast from '../DToast/DToast';
import DIcon from '../DIcon';
import { useDContext } from '../../contexts';

import { ComponentStateColor, LiveRegionRole } from '../interface';

/**
 * Data used to render the default DToast component via `useDToast`.
 * When `description` is provided, the toast renders with a header and body layout.
 * When omitted, a compact single-row body layout is used instead.
 */
export type ToastData = {
  /** Main text displayed in the toast. */
  title: string;
  /** Optional secondary text. When present, activates the header + body layout. */
  description?: string;
  /** Timestamp string shown in the header (e.g. "just now").
   * Only visible when `description` is set. */
  timestamp?: string;
  /** Icon name from the active icon set in `DContextProvider`. Shown before the title. */
  icon?: string;
  /** Overrides the default close icon from the context icon map. */
  closeIcon?: string;
  /** Applies the `toast-{color}` CSS modifier class. */
  color?: ComponentStateColor;
  /**
   * Live region role of the toast. Defaults to `alert`; use `status` for
   * confirmations so the screen reader doesn't interrupt the user.
   */
  role?: LiveRegionRole;
  /** Accessible name of the close button. Defaults to `"Close"`. */
  closeAriaLabel?: string;
};

/** Options forwarded to react-hot-toast for a single toast instance. */
export interface DToastOptions {
  /** Stable id; reusing it updates the existing toast in place. */
  id?: string;
  /** Auto-dismiss delay in milliseconds. */
  duration?: number;
  /** Overrides the container default position for this individual toast. */
  position?: ToastPosition;
}

/**
 * Hook that provides a `toast` function to dispatch DToast notifications.
 *
 * Prerequisites:
 * - The calling component must be inside `DContextProvider` (provides icon context).
 * - `DToastContainer` must be present somewhere in the component tree as a render target.
 *
 * @returns {{ toast, dismiss, remove }} The toast dispatcher and the functions
 * that close a toast programmatically.
 * @requires DContextProvider
 * @requires DToastContainer
 * @example
 * const { toast } = useDToast();
 * toast({ title: 'Saved', color: 'success' });
 */
export default function useDToast() {
  const {
    iconMap: {
      xLg,
    },
  } = useDContext();

  /**
   * Dispatches a toast notification rendered as a `DToast` component.
   * When `data` is a `ToastData` object, the default DToast layout is used.
   * When `data` is a render function, full custom content is rendered instead.
   * Returns the toast ID, which can be passed to `dismiss(id)`.
   * @param data - Toast content as `ToastData` or a render function for custom layouts.
   * @param toastProps - Optional per-toast overrides: id, duration, position.
   */
  const toast = useCallback((
    data: ToastData | ValueFunction<Renderable, Toast>,
    toastProps?: DToastOptions,
  ) => {
    if (typeof data === 'function') {
      return reactHotToast.custom(data, toastProps);
    }

    const {
      title,
      description,
      icon,
      closeIcon,
      timestamp,
      color,
      role,
      closeAriaLabel = 'Close',
    } = data;

    // `visible` is not read: the toast stays mounted while `.d-toast-item`
    // animates it out, and the container unmounts it when the animation ends.
    return reactHotToast.custom(({ id }) => {
      if (!description) {
        return (
          <DToast
            role={role}
            className={classNames({
              [`toast-${color}`]: !!color,
            }, 'show')}
          >
            <DToast.Body>
              {icon && (
                <DIcon className="toast-icon" icon={icon} />
              )}
              <p className="toast-title">
                {title}
              </p>
              <button
                type="button"
                className="d-close"
                aria-label={closeAriaLabel}
                onClick={() => reactHotToast.dismiss(id)}
              >
                <DIcon icon={closeIcon || xLg} />
              </button>
            </DToast.Body>
          </DToast>
        );
      }
      return (
        <DToast
          role={role}
          className={classNames({
            [`toast-${color}`]: !!color,
          }, 'show')}
        >
          <DToast.Header>
            {icon && (
              <DIcon className="toast-icon" icon={icon} />
            )}
            <p className="toast-title">
              {title}
            </p>
            {timestamp && (
              <small className="toast-timestamp">{timestamp}</small>
            )}
            <button
              type="button"
              className="d-close"
              aria-label={closeAriaLabel}
              onClick={() => reactHotToast.dismiss(id)}
            >
              <DIcon icon={closeIcon || xLg} />
            </button>
          </DToast.Header>
          <DToast.Body>
            <span>
              {description}
            </span>
          </DToast.Body>
        </DToast>
      );
    }, toastProps);
  }, [xLg]);

  /**
   * Closes a toast, or every toast when called without an id.
   * The container reads the store of `react-hot-toast/headless`, which is not
   * the one of the main entry: a `toast.dismiss` imported from
   * `react-hot-toast` does not reach it.
   * @param id - Id returned by `toast`. Without it, every live toast closes.
   */
  const dismiss = useCallback((id?: string) => {
    reactHotToast.dismiss(id);
  }, []);

  /**
   * Removes a toast with no exit animation, or every toast without an id.
   * @param id - Id returned by `toast`. Without it, every live toast is removed.
   */
  const remove = useCallback((id?: string) => {
    reactHotToast.remove(id);
  }, []);

  return {
    toast,
    dismiss,
    remove,
  };
}
