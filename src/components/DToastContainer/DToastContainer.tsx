import { useMemo, useRef } from 'react';
import classNames from 'classnames';
import { useToaster } from 'react-hot-toast/headless';

import type { CSSProperties } from 'react';
import type { DefaultToastOptions, Toast, ToastPosition } from 'react-hot-toast/headless';

import { PREFIX_BS } from '../config';
import DToastItem from './DToastItem';
import useToastExitDelay from './useToastExitDelay';
import useToastPause from './useToastPause';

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
  position?: ToastPosition;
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
   * Mirrors `DefaultToastOptions` from `react-hot-toast`.
   */
  toastOptions?: DefaultToastOptions;
  /**
   * Gap in pixels between stacked toasts. Without it, the gap is the one of
   * the stylesheet, `--#{$prefix}toast-container-gutter`, which a theme sets.
   * @default 8
   */
  gutter?: number;
};

/** Every position, in the order the container renders its groups. */
const TOAST_POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const satisfies readonly ToastPosition[];

/** Live toasts of every position, in the order the container renders them. */
type ToastGroups = Partial<Record<ToastPosition, Toast[]>>;

/**
 * Render target of the toasts dispatched with `useDToast`. Mount it once near
 * the root of the application, inside `DContextProvider`.
 *
 * It reads the toasts from the headless entry of react-hot-toast, which does
 * not carry goober, and positions and animates them with the static stylesheet
 * of the package: it writes no rule to the document at runtime, so it works
 * under a Content Security Policy without `'unsafe-inline'`.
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
    gutter,
  }: DToastContainerProps,
) {
  const containerRef = useRef<HTMLDivElement>(null);

  // `DToastItem` removes the toast as soon as its exit animation ends. The
  // `removeDelay` is the fallback for a toast whose animation never runs, and
  // it follows the duration the stylesheet gives the animation, so a theme that
  // changes it does not cut the exit short. `toastOptions` still wins.
  const exitDelay = useToastExitDelay(containerRef);
  const options = useMemo<DefaultToastOptions>(() => ({
    removeDelay: exitDelay,
    ...toastOptions,
  }), [exitDelay, toastOptions]);

  const { toasts, handlers } = useToaster(options);
  const pause = useToastPause(handlers.startPause, handlers.endPause);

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

  // The gutter is written inline only when the consumer sets it: the custom
  // property of the stylesheet, or the one `containerStyle` carries, is what
  // gives the gap its default and makes it themeable.
  const style = useMemo(() => ({
    ...containerStyle,
    ...(gutter !== undefined && {
      [`--${PREFIX_BS}toast-container-gutter`]: `${gutter}px`,
    }),
  }) as CSSProperties, [containerStyle, gutter]);

  return (
    <div
      ref={containerRef}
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
                pause={pause}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
