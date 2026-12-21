import type { CSSProperties, ReactNode } from 'react';

/**
 * Corner of the viewport a toast is anchored to.
 * The container resolves it for every toast that does not set its own.
 */
export type DToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

/** Every position, in the order the container renders its groups. */
export const TOAST_POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const satisfies readonly DToastPosition[];

/**
 * State of a single toast, handed to its render function on every render.
 * `visible` turns `false` while the toast animates out, right before it is
 * unmounted; a render function may use it to run its own exit animation.
 */
export type DToastRenderProps = {
  /** Id of the toast, the one `dToast.dismiss` takes. */
  id: string;
  /** `false` while the toast animates out. */
  visible: boolean;
  /** Position the container resolved for this toast. */
  position: DToastPosition;
  /** Auto-dismiss delay in milliseconds, `Infinity` when it never expires. */
  duration: number;
  /** `Date.now()` of the moment the toast was dispatched. */
  createdAt: number;
};

/** Render function of a toast. It receives the state of its own toast. */
export type DToastRenderer = (toast: DToastRenderProps) => ReactNode;

/** Options of a single toast instance. */
export type DToastOptions = {
  /** Stable id; reusing it updates the existing toast in place. */
  id?: string;
  /**
   * Auto-dismiss delay in milliseconds. Pass `Infinity` to keep the toast
   * until it is dismissed.
   * @default 4000
   */
  duration?: number;
  /** Overrides the container default position for this individual toast. */
  position?: DToastPosition;
  /** Additional CSS class applied to the wrapper of this toast. */
  className?: string;
  /** Inline styles applied to the wrapper of this toast. */
  style?: CSSProperties;
};

/**
 * Defaults the container applies to every toast that does not set its own.
 * They are the same options of a single toast, minus its identity.
 */
export type DToastDefaultOptions = Omit<DToastOptions, 'id'>;

/**
 * @internal
 * Record the store keeps for a live toast. `position` stays unresolved here:
 * the container resolves it against its own `position` prop at render time.
 */
export type DToastEntry = {
  id: string;
  render: DToastRenderer;
  duration: number;
  position?: DToastPosition;
  className?: string;
  style?: CSSProperties;
  visible: boolean;
  createdAt: number;
};
