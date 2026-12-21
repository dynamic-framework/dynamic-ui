import { useMemo } from 'react';
import classNames from 'classnames';
import { useToaster } from 'react-hot-toast/headless';

import type { CSSProperties } from 'react';
import type { DefaultToastOptions, Toast, ToastPosition } from 'react-hot-toast/headless';

import { PREFIX_BS } from '../config';
import DToastItem from './DToastItem';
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
   * Gap in pixels between stacked toasts.
   * @default 8
   */
  gutter?: number;
};

/**
 * Time a dismissed toast stays mounted so it can animate out, given to
 * react-hot-toast as `removeDelay`. It mirrors the exit animation of
 * `.d-toast-item` in `_d-toast-container.scss`; changing one without the other
 * either cuts the animation short or leaves a gap in the stack.
 */
const TOAST_REMOVE_DELAY = 300;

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
    gutter = 8,
  }: DToastContainerProps,
) {
  // The exit animation is ours, so the toast is removed when it ends and not
  // after the second react-hot-toast waits by default. A `removeDelay` in
  // `toastOptions` still wins, for a consumer that animates its own content.
  const options = useMemo<DefaultToastOptions>(() => ({
    removeDelay: TOAST_REMOVE_DELAY,
    ...toastOptions,
  }), [toastOptions]);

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
                pause={pause}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
