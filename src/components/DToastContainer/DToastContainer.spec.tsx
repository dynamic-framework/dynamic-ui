import { act, fireEvent, render } from '@testing-library/react';
import { toast } from 'react-hot-toast/headless';

import type { CSSProperties } from 'react';
import type { ToastOptions } from 'react-hot-toast/headless';

import DToastContainer from './DToastContainer';

/**
 * Fallback before a dismissed toast is removed, read from the stylesheet. In
 * jsdom nothing computes, so it is the default of `useToastExitDelay`.
 */
const FALLBACK_REMOVE_DELAY = 300;

/**
 * An interaction and the time that follows it go in separate `act` blocks: the
 * state update of the first is flushed when its block ends, and only then does
 * react-hot-toast hold or resume the delays. Together, the timers would run
 * before the pause ever reached the store.
 */
const interact = (interaction: () => void) => {
  act(interaction);
};

/** jsdom runs no animation: the exit of a toast is fired by hand. */
const endExitAnimation = (item: Element) => {
  act(() => {
    fireEvent.animationEnd(item);
  });
};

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

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    const item = container.querySelector('.d-toast-item')!;
    expect(item).toHaveClass('d-toast-item-exit');

    endExitAnimation(item);
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('marks the toast on its way out and unmounts it when its exit animation ends', () => {
    const { container } = render(<DToastContainer />);

    const id = showToast({ duration: Infinity });

    act(() => {
      toast.dismiss(id);
    });
    const item = container.querySelector('.d-toast-item')!;
    expect(item).toHaveClass('d-toast-item-exit');

    // The removal follows the animation, not a fixed delay, so a theme is free
    // to change `--bs-toast-item-animation-duration`.
    endExitAnimation(item);
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('ignores the animation of the content of the toast', () => {
    const { container } = render(<DToastContainer />);

    const id = showToast({ duration: Infinity });
    act(() => {
      toast.dismiss(id);
    });

    act(() => {
      fireEvent.animationEnd(container.querySelector('.toast')!);
    });

    expect(container.querySelector('.d-toast-item')).toBeInTheDocument();
  });

  it('removes a toast that never animates with the fallback delay', () => {
    const { container } = render(<DToastContainer />);

    const id = showToast({ duration: Infinity });
    act(() => {
      toast.dismiss(id);
    });

    act(() => {
      jest.advanceTimersByTime(FALLBACK_REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('takes the fallback delay from the duration the stylesheet gives the exit', () => {
    const { container } = render(
      <DToastContainer
        containerStyle={{ '--bs-toast-item-animation-duration': '800ms' } as CSSProperties}
      />,
    );

    const id = showToast({ duration: Infinity });
    // The removal is scheduled in the effect that follows the dismissal, so
    // the delay only starts counting once this block commits.
    act(() => {
      toast.dismiss(id);
    });

    act(() => {
      jest.advanceTimersByTime(FALLBACK_REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(800 - FALLBACK_REMOVE_DELAY);
    });
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('takes the removeDelay of toastOptions as the fallback', () => {
    const { container } = render(<DToastContainer toastOptions={{ removeDelay: 2000 }} />);

    const id = showToast({ duration: Infinity });

    act(() => {
      toast.dismiss(id);
      jest.advanceTimersByTime(FALLBACK_REMOVE_DELAY);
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
    interact(() => fireEvent.mouseEnter(container.querySelector('.d-toast-item')!));

    act(() => {
      toast.dismiss(hovered);
    });
    endExitAnimation(container.querySelector('.d-toast-item')!);
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();

    // The toast left with the pointer over it, so no mouseleave ever reaches
    // it: a pause held by that toast would stop every later toast.
    showToast({ duration: 1000 });
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    endExitAnimation(container.querySelector('.d-toast-item')!);
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('keeps the delay held when the focus leaves a toast the pointer is still over', () => {
    const { container } = render(<DToastContainer />);

    showToast({ duration: 1000 });
    const item = container.querySelector('.d-toast-item')!;

    interact(() => fireEvent.mouseEnter(item));
    interact(() => fireEvent.focus(item));
    interact(() => fireEvent.blur(item));
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(container.querySelector('.d-toast-item')).not.toHaveClass('d-toast-item-exit');

    interact(() => fireEvent.mouseLeave(item));
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    endExitAnimation(container.querySelector('.d-toast-item')!);
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });

  it('holds the auto-dismiss delay while the pointer is over a toast', () => {
    const { container } = render(<DToastContainer />);

    showToast({ duration: 1000 });
    const item = container.querySelector('.d-toast-item')!;

    interact(() => fireEvent.mouseEnter(item));
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(container.querySelector('.d-toast-item')).not.toHaveClass('d-toast-item-exit');

    interact(() => fireEvent.mouseLeave(item));
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    endExitAnimation(container.querySelector('.d-toast-item')!);
    expect(container.querySelector('.d-toast-item')).not.toBeInTheDocument();
  });
});
