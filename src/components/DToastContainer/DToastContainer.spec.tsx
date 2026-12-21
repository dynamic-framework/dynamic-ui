import { act, fireEvent, render } from '@testing-library/react';

import dToast from './dToast';
import toastStore, { TOAST_EXIT_DURATION } from './toastStore';
import DToastContainer from './DToastContainer';

import type { DToastOptions } from './types';

const showToast = (options?: DToastOptions) => {
  let id = '';
  act(() => {
    id = dToast.custom(({ id: toastId }) => (
      <div className="toast show">{toastId}</div>
    ), options);
  });
  return id;
};

describe('DToastContainer', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => {
      toastStore.remove();
      toastStore.resume();
    });
    jest.useRealTimers();
  });

  test('renders without crashing', () => {
    render(
      <DToastContainer />,
    );
  });

  it('renders no group until a toast is dispatched', () => {
    const { container } = render(<DToastContainer />);

    expect(container.querySelector('.d-toast-container')).toBeInTheDocument();
    expect(container.querySelector('.d-toast-group')).not.toBeInTheDocument();

    showToast();

    expect(container.querySelector('.d-toast-group-bottom-center')).toBeInTheDocument();
    expect(container.querySelector('.d-toast-item')).toBeInTheDocument();
  });

  it('groups each toast by the position it resolves to', () => {
    const { container } = render(<DToastContainer position="top-right" />);

    showToast();
    showToast({ position: 'bottom-left' });

    expect(container.querySelectorAll('.d-toast-group-top-right .d-toast-item')).toHaveLength(1);
    expect(container.querySelectorAll('.d-toast-group-bottom-left .d-toast-item')).toHaveLength(1);
  });

  it('renders the newest toast first, so the stacking order is the CSS one', () => {
    const { container } = render(<DToastContainer position="top-right" />);

    const first = showToast();
    const second = showToast();

    const items = [...container.querySelectorAll('.d-toast-item')];
    expect(items.map((item) => item.getAttribute('data-toast-id'))).toEqual([second, first]);
  });

  it.each([
    ['reverses the stack with reverseOrder', true, true],
    ['keeps the default stack without it', false, false],
  ])('%s', (_, reverseOrder, expected) => {
    const { container } = render(<DToastContainer reverseOrder={reverseOrder} />);

    showToast();

    expect(container.querySelector('.d-toast-group')!.classList.contains('d-toast-group-reverse'))
      .toBe(expected);
  });

  it('applies the container class, styles and gutter', () => {
    const { container } = render(
      <DToastContainer
        containerClassName="custom-toast-container"
        containerStyle={{ opacity: 0.5 }}
        gutter={16}
      />,
    );

    const toastContainer = container.querySelector<HTMLElement>('.d-toast-container')!;
    expect(toastContainer).toHaveClass('custom-toast-container');
    expect(toastContainer.style.opacity).toBe('0.5');
    expect(toastContainer.style.getPropertyValue('--bs-toast-container-gutter')).toBe('16px');
  });

  it('takes the duration of toastOptions as the default of every toast', () => {
    const { container } = render(<DToastContainer toastOptions={{ duration: 1000 }} />);

    showToast();

    act(() => {
      jest.advanceTimersByTime(1000 + TOAST_EXIT_DURATION);
    });

    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('marks the toast on its way out and unmounts it when the exit ends', () => {
    const { container } = render(<DToastContainer />);

    const id = showToast({ duration: Infinity });

    act(() => {
      dToast.dismiss(id);
    });
    expect(container.querySelector('.d-toast-item')).toHaveClass('d-toast-item-exit');

    act(() => {
      jest.advanceTimersByTime(TOAST_EXIT_DURATION);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('holds the auto-dismiss delay while the pointer is over a toast', () => {
    const { container } = render(<DToastContainer />);

    showToast({ duration: 1000 });
    const item = container.querySelector('.d-toast-item')!;

    act(() => {
      fireEvent.mouseEnter(item);
      jest.advanceTimersByTime(5000);
    });
    expect(container.querySelector('.d-toast-item')).toBeInTheDocument();

    act(() => {
      fireEvent.mouseLeave(item);
      jest.advanceTimersByTime(1000 + TOAST_EXIT_DURATION);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });
});
