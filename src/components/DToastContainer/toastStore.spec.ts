import toastStore, { DEFAULT_TOAST_DURATION, TOAST_EXIT_DURATION } from './toastStore';

const renderToast = () => null;

const ids = () => toastStore.getSnapshot().map((toast) => toast.id);

const visibilityOf = (id: string) => toastStore.getSnapshot()
  .find((toast) => toast.id === id)?.visible;

describe('toastStore', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    toastStore.remove();
    toastStore.resume();
    toastStore.setDefaults({});
    jest.useRealTimers();
  });

  it('creates a toast and notifies its subscribers', () => {
    const listener = jest.fn();
    const unsubscribe = toastStore.subscribe(listener);

    const id = toastStore.create(renderToast);

    expect(listener).toHaveBeenCalledTimes(1);
    expect(ids()).toEqual([id]);
    expect(toastStore.getSnapshot()[0]).toMatchObject({
      visible: true,
      duration: DEFAULT_TOAST_DURATION,
    });

    unsubscribe();
    toastStore.create(renderToast);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('stacks the newest toast first', () => {
    const first = toastStore.create(renderToast);
    const second = toastStore.create(renderToast);

    expect(ids()).toEqual([second, first]);
  });

  it('updates the toast that already holds the id, keeping its place', () => {
    const first = toastStore.create(renderToast, { id: 'kept' });
    toastStore.create(renderToast, { id: 'other' });
    const { createdAt } = toastStore.getSnapshot().find((toast) => toast.id === 'kept')!;

    jest.advanceTimersByTime(1000);
    const second = toastStore.create(renderToast, { id: 'kept', duration: 9000 });

    expect(second).toBe(first);
    expect(ids()).toEqual(['other', 'kept']);
    expect(toastStore.getSnapshot()[1]).toMatchObject({ duration: 9000, createdAt });
  });

  it('dismisses the toast when its duration is over and removes it after the exit', () => {
    const id = toastStore.create(renderToast, { duration: 1000 });

    jest.advanceTimersByTime(999);
    expect(visibilityOf(id)).toBe(true);

    jest.advanceTimersByTime(1);
    expect(visibilityOf(id)).toBe(false);

    jest.advanceTimersByTime(TOAST_EXIT_DURATION);
    expect(ids()).toEqual([]);
  });

  it('never dismisses a toast with an infinite duration', () => {
    const id = toastStore.create(renderToast, { duration: Infinity });

    jest.advanceTimersByTime(DEFAULT_TOAST_DURATION * 10);

    expect(visibilityOf(id)).toBe(true);
  });

  it('takes the duration of the toast over the container default', () => {
    toastStore.setDefaults({ duration: 10000 });

    const withDefault = toastStore.create(renderToast);
    const withOwn = toastStore.create(renderToast, { duration: 500 });

    jest.advanceTimersByTime(500);
    expect(visibilityOf(withOwn)).toBe(false);
    expect(visibilityOf(withDefault)).toBe(true);
  });

  it('takes the position and the styles of the container default', () => {
    toastStore.setDefaults({ position: 'top-left', className: 'from-default' });

    toastStore.create(renderToast);
    toastStore.create(renderToast, { position: 'bottom-right' });

    expect(toastStore.getSnapshot()[1]).toMatchObject({
      position: 'top-left',
      className: 'from-default',
    });
    expect(toastStore.getSnapshot()[0]).toMatchObject({ position: 'bottom-right' });
  });

  it('dismisses every toast when it gets no id', () => {
    toastStore.create(renderToast, { duration: Infinity });
    toastStore.create(renderToast, { duration: Infinity });

    toastStore.dismiss();

    expect(toastStore.getSnapshot().every((toast) => !toast.visible)).toBe(true);
    jest.advanceTimersByTime(TOAST_EXIT_DURATION);
    expect(ids()).toEqual([]);
  });

  it('removes a toast right away, with no exit animation', () => {
    const id = toastStore.create(renderToast);

    toastStore.remove(id);

    expect(ids()).toEqual([]);
  });

  it('holds the auto-dismiss delay while it is paused', () => {
    const id = toastStore.create(renderToast, { duration: 1000 });

    jest.advanceTimersByTime(600);
    toastStore.pause();
    jest.advanceTimersByTime(5000);
    expect(visibilityOf(id)).toBe(true);

    toastStore.resume();
    jest.advanceTimersByTime(399);
    expect(visibilityOf(id)).toBe(true);

    jest.advanceTimersByTime(1);
    expect(visibilityOf(id)).toBe(false);
  });

  it('starts the delay of a toast created while it is paused once it resumes', () => {
    toastStore.pause();
    const id = toastStore.create(renderToast, { duration: 1000 });

    jest.advanceTimersByTime(5000);
    expect(visibilityOf(id)).toBe(true);

    toastStore.resume();
    jest.advanceTimersByTime(1000);
    expect(visibilityOf(id)).toBe(false);
  });

  it('keeps an empty snapshot on the server', () => {
    toastStore.create(renderToast);

    expect(toastStore.getServerSnapshot()).toEqual([]);
  });
});
