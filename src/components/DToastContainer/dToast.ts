import toastStore from './toastStore';

import type { DToastOptions, DToastRenderer } from './types';

/**
 * Imperative toast API, usable anywhere, including outside the component tree.
 * Inside a component prefer `useDToast`, which renders the `DToast` layout and
 * resolves the icons from `DContextProvider`.
 *
 * @example
 * const id = dToast.custom(({ visible }) => <DToast className="show">…</DToast>);
 * dToast.dismiss(id);
 */
const dToast = {
  /**
   * Dispatches a toast rendered by `render`. Reusing an `id` updates the toast
   * in place instead of stacking a new one.
   * @returns the id of the toast.
   */
  custom: (render: DToastRenderer, options?: DToastOptions) => toastStore.create(render, options),
  /**
   * Starts the exit animation of a toast and unmounts it when it ends.
   * Without `id`, every live toast is dismissed.
   */
  dismiss: (id?: string) => toastStore.dismiss(id),
  /**
   * Unmounts a toast right away, with no exit animation.
   * Without `id`, every live toast is removed.
   */
  remove: (id?: string) => toastStore.remove(id),
};

export default dToast;
