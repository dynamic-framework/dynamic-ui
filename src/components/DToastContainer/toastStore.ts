import type {
  DToastDefaultOptions,
  DToastEntry,
  DToastOptions,
  DToastRenderer,
} from './types';

/** Auto-dismiss delay used when neither the toast nor the container sets one. */
export const DEFAULT_TOAST_DURATION = 4000;

/**
 * Time a dismissed toast stays mounted so it can animate out. It mirrors the
 * exit animation of `.d-toast-item` in `_d-toast-container.scss`; changing one
 * without the other either cuts the animation short or leaves a gap.
 */
export const TOAST_EXIT_DURATION = 300;

type Listener = () => void;

type ToastTimer = {
  /** Undefined while the timer is held by a pause. */
  timeoutId?: ReturnType<typeof setTimeout>;
  /** Milliseconds left when the timer was last started. */
  remaining: number;
  /** `Date.now()` of the moment the timer was last started. */
  startedAt: number;
};

/** Newest first, the order the container renders them in. */
let toasts: readonly DToastEntry[] = [];
let defaults: DToastDefaultOptions = {};
let paused = false;
let autoIdCount = 0;

const listeners = new Set<Listener>();
const dismissTimers = new Map<string, ToastTimer>();
const removeTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** Stable empty snapshot for the server, where no toast is ever dispatched. */
const SERVER_SNAPSHOT: readonly DToastEntry[] = [];

/** Sequential id for toasts dispatched without one of their own. */
function nextAutoId() {
  autoIdCount += 1;
  return `d-toast-${autoIdCount}`;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function setToasts(next: readonly DToastEntry[]) {
  toasts = next;
  emit();
}

function clearDismissTimer(id: string) {
  const timer = dismissTimers.get(id);
  if (timer) {
    clearTimeout(timer.timeoutId);
    dismissTimers.delete(id);
  }
}

function clearRemoveTimer(id: string) {
  const timeoutId = removeTimers.get(id);
  if (timeoutId !== undefined) {
    clearTimeout(timeoutId);
    removeTimers.delete(id);
  }
}

/** Drops the toast from the state, once its exit animation is over. */
function removeToast(id?: string) {
  const targets = id === undefined ? toasts.map((toast) => toast.id) : [id];
  targets.forEach((targetId) => {
    clearDismissTimer(targetId);
    clearRemoveTimer(targetId);
  });
  const next = toasts.filter((toast) => !targets.includes(toast.id));
  if (next.length !== toasts.length) {
    setToasts(next);
  }
}

/** Starts the exit animation and schedules the removal of the toast. */
function dismissToast(id?: string) {
  const targets = (id === undefined ? toasts : toasts.filter((toast) => toast.id === id))
    .filter((toast) => toast.visible)
    .map((toast) => toast.id);
  if (targets.length === 0) {
    return;
  }
  targets.forEach((targetId) => {
    clearDismissTimer(targetId);
    clearRemoveTimer(targetId);
    removeTimers.set(targetId, setTimeout(() => removeToast(targetId), TOAST_EXIT_DURATION));
  });
  setToasts(toasts.map((toast) => (
    targets.includes(toast.id) ? { ...toast, visible: false } : toast
  )));
}

function startDismissTimer(id: string, remaining: number) {
  dismissTimers.set(id, {
    timeoutId: setTimeout(() => dismissToast(id), remaining),
    remaining,
    startedAt: Date.now(),
  });
}

function scheduleDismiss(id: string, duration: number) {
  clearDismissTimer(id);
  if (!Number.isFinite(duration)) {
    return;
  }
  if (paused) {
    // The pointer is already over a toast: the delay starts when it leaves.
    dismissTimers.set(id, { remaining: duration, startedAt: Date.now() });
    return;
  }
  startDismissTimer(id, duration);
}

/**
 * Adds a toast, or updates the one that already holds `options.id` keeping its
 * place in the stack. Returns the id of the toast.
 */
function createToast(render: DToastRenderer, options: DToastOptions = {}) {
  const id = options.id ?? nextAutoId();
  const duration = options.duration ?? defaults.duration ?? DEFAULT_TOAST_DURATION;
  const existing = toasts.find((toast) => toast.id === id);
  const entry: DToastEntry = {
    id,
    render,
    duration,
    position: options.position ?? defaults.position,
    className: options.className ?? defaults.className,
    style: options.style ?? defaults.style,
    visible: true,
    createdAt: existing?.createdAt ?? Date.now(),
  };
  clearRemoveTimer(id);
  setToasts(existing
    ? toasts.map((toast) => (toast.id === id ? entry : toast))
    : [entry, ...toasts]);
  scheduleDismiss(id, duration);
  return id;
}

/** Holds every auto-dismiss delay while the user reads a toast. */
function pause() {
  if (paused) {
    return;
  }
  paused = true;
  dismissTimers.forEach((timer) => {
    clearTimeout(timer.timeoutId);
    // eslint-disable-next-line no-param-reassign
    timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));
  });
}

/** Resumes every auto-dismiss delay with the time it had left. */
function resume() {
  if (!paused) {
    return;
  }
  paused = false;
  [...dismissTimers.entries()].forEach(([id, timer]) => {
    startDismissTimer(id, timer.remaining);
  });
}

/**
 * @internal
 * Store of the live toasts, shared by every `useDToast` caller and read by
 * `DToastContainer`. It lives outside React so a toast can be dispatched from
 * anywhere, including outside the component tree.
 */
const toastStore = {
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => toasts,
  getServerSnapshot: () => SERVER_SNAPSHOT,
  /** Defaults published by the mounted `DToastContainer`. */
  setDefaults: (next: DToastDefaultOptions) => {
    defaults = next;
  },
  create: createToast,
  dismiss: dismissToast,
  remove: removeToast,
  pause,
  resume,
};

export default toastStore;
