import { useMemo } from 'react';
import classNames from 'classnames';

import type { CSSProperties } from 'react';

import { PREFIX_BS } from '../config';
import DToastItem from './DToastItem';
import useToastStore from './useToastStore';
import { TOAST_POSITIONS } from './types';

import type {
  DToastDefaultOptions,
  DToastEntry,
  DToastPosition,
} from './types';

/**
 * Props for `DToastContainer`. This component must be placed once near the root
 * of your application (typically inside `DContextProvider`) so that toasts
 * dispatched via `useDToast` have a render target.
 */
export type DToastContainerProps = {
  /**
   * Additional CSS class applied to the portal container `<div>`.
   * Useful for scoping z-index or stacking context in your layout.
   */
  containerClassName?: string;
  /**
   * Default position for toasts that do not specify their own `position`.
   * @default 'bottom-center'
   */
  position?: DToastPosition;
  /**
   * When `true`, new toasts appear at the bottom of the stack instead of the top.
   * @default false
   */
  reverseOrder?: boolean;
  /**
   * Inline styles applied to the portal container `<div>`.
   */
  containerStyle?: CSSProperties;
  /**
   * Default options merged into every toast rendered inside this container.
   * A toast that sets the same option wins over the default.
   */
  toastOptions?: DToastDefaultOptions;
  /**
   * Gap in pixels between stacked toasts.
   * @default 8
   */
  gutter?: number;
};

/** Live toasts of every position, in the order the container renders them. */
type ToastGroups = Partial<Record<DToastPosition, DToastEntry[]>>;

/**
 * Render target of the toasts dispatched with `useDToast` or `dToast`.
 * Mount it once near the root of the application, inside `DContextProvider`.
 *
 * It positions and animates the toasts with the static stylesheet of the
 * package: it writes no rule to the document at runtime, so it works under a
 * Content Security Policy without `'unsafe-inline'`.
 *
 * @example
 * <DContextProvider>
 *   <App />
 *   <DToastContainer position="top-right" />
 * </DContextProvider>
 */
export default function DToastContainer(
  {
    containerClassName,
    position = 'bottom-center',
    reverseOrder = false,
    containerStyle,
    toastOptions,
    gutter = 8,
  }: DToastContainerProps,
) {
  const { toasts, pause, resume } = useToastStore(toastOptions);

  const groups = useMemo(() => toasts.reduce<ToastGroups>((accumulator, toast) => {
    const toastPosition = toast.position ?? position;
    const group = accumulator[toastPosition];
    if (group) {
      group.push(toast);
    } else {
      // eslint-disable-next-line no-param-reassign
      accumulator[toastPosition] = [toast];
    }
    return accumulator;
  }, {}), [toasts, position]);

  const style = useMemo(() => ({
    ...containerStyle,
    [`--${PREFIX_BS}toast-container-gutter`]: `${gutter}px`,
  }) as CSSProperties, [containerStyle, gutter]);

  return (
    <div
      className={classNames('d-toast-container', containerClassName)}
      style={style}
    >
      {TOAST_POSITIONS.map((groupPosition) => {
        const group = groups[groupPosition];
        if (!group) {
          return null;
        }
        return (
          <div
            key={groupPosition}
            className={classNames(
              'd-toast-group',
              `d-toast-group-${groupPosition}`,
              { 'd-toast-group-reverse': reverseOrder },
            )}
          >
            {group.map((toast) => (
              <DToastItem
                key={toast.id}
                toast={toast}
                position={groupPosition}
                onPause={pause}
                onResume={resume}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
