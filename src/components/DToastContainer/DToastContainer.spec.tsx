import { act, fireEvent, render } from '@testing-library/react';
import { toast } from 'react-hot-toast/headless';

import type { ToastOptions } from 'react-hot-toast/headless';

import DToastContainer from './DToastContainer';

/** Time the container gives react-hot-toast to animate the toast out. */
const REMOVE_DELAY = 300;

const showToast = (options?: ToastOptions) => {
  let id = '';
  act(() => {
    id = toast.custom(({ id: toastId }) => (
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
      toast.remove();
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

    // The dismissal and the removal are two state updates: react-hot-toast
    // schedules the second one in the effect that follows the first.
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(container.querySelector('.d-toast-item')).toHaveClass('d-toast-item-exit');

    act(() => {
      jest.advanceTimersByTime(REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('marks the toast on its way out and unmounts it when the exit ends', () => {
    const { container } = render(<DToastContainer />);

    const id = showToast({ duration: Infinity });

    act(() => {
      toast.dismiss(id);
    });
    expect(container.querySelector('.d-toast-item')).toHaveClass('d-toast-item-exit');

    act(() => {
      jest.advanceTimersByTime(REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('keeps the removeDelay of toastOptions over the default of the container', () => {
    const { container } = render(<DToastContainer toastOptions={{ removeDelay: 2000 }} />);

    const id = showToast({ duration: Infinity });

    act(() => {
      toast.dismiss(id);
      jest.advanceTimersByTime(REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('resumes the delays when a hovered toast is removed under the pointer', () => {
    const { container } = render(<DToastContainer />);

    const hovered = showToast({ duration: Infinity });
    fireEvent.mouseEnter(container.querySelector('.d-toast-item')!);

    act(() => {
      toast.dismiss(hovered);
      jest.advanceTimersByTime(REMOVE_DELAY);
    });
    act(() => {
      jest.advanceTimersByTime(REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();

    // The toast left with the pointer over it, so no mouseleave ever reaches
    // it: a pause held by that toast would stop every later toast.
    showToast({ duration: 1000 });
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    act(() => {
      jest.advanceTimersByTime(REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('keeps the delay held when the focus leaves a toast the pointer is still over', () => {
    const { container } = render(<DToastContainer />);

    showToast({ duration: 1000 });
    const item = container.querySelector('.d-toast-item')!;

    act(() => {
      fireEvent.mouseEnter(item);
      fireEvent.focus(item);
      fireEvent.blur(item);
      jest.advanceTimersByTime(5000);
    });
    expect(container.querySelector('.d-toast-item')).toBeInTheDocument();

    act(() => {
      fireEvent.mouseLeave(item);
      jest.advanceTimersByTime(1000);
    });
    act(() => {
      jest.advanceTimersByTime(REMOVE_DELAY);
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
      jest.advanceTimersByTime(1000);
    });
    act(() => {
      jest.advanceTimersByTime(REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });
});
