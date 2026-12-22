import { act, renderHook } from '@testing-library/react';
import useDisableBodyScrollEffect from '../useDisableBodyScrollEffect';

describe('useDisableBodyScrollEffect', () => {
  beforeEach(() => {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  });

  it('should set body overflow and paddingRight to hidden and 0px when disable is true', () => {
    renderHook(() => useDisableBodyScrollEffect(true));
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('0px');
  });

  it('should set body overflow and paddingRight to unset when disable is false', () => {
    renderHook(() => useDisableBodyScrollEffect(false));
    expect(document.body.style.overflow).toBe('unset');
    expect(document.body.style.paddingRight).toBe('0px');
  });

  it('should reset body styles when disable changes from true to false', () => {
    const { rerender } = renderHook((props) => useDisableBodyScrollEffect(props), {
      initialProps: true,
    });
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.style.paddingRight).toBe('0px');
    rerender(false);
    expect(document.body.style.overflow).toBe('unset');
    expect(document.body.style.paddingRight).toBe('0px');
  });

  it('should restore the scroll when a locked caller unmounts', () => {
    const { unmount } = renderHook(() => useDisableBodyScrollEffect(true));
    expect(document.body.style.overflow).toBe('hidden');

    unmount();

    expect(document.body.style.overflow).toBe('unset');
  });

  it('should keep the lock until the last caller lets go', () => {
    const first = renderHook(() => useDisableBodyScrollEffect(true));
    const second = renderHook(() => useDisableBodyScrollEffect(true));

    first.unmount();
    expect(document.body.style.overflow).toBe('hidden');

    second.unmount();
    expect(document.body.style.overflow).toBe('unset');
  });
  it('should keep the scrollbar compensation when a second overlay locks', () => {
    // jsdom has no layout, so the scrollbar width is faked: with the page
    // locked the scrollbar is gone and measuring again would yield 0.
    const widths = { client: 1000 };
    Object.defineProperty(document.documentElement, 'clientWidth', {
      configurable: true,
      get: () => widths.client,
    });
    window.innerWidth = 1015;

    const first = renderHook(() => useDisableBodyScrollEffect(true));
    expect(document.body.style.paddingRight).toBe('15px');

    widths.client = 1015;
    const second = renderHook(() => useDisableBodyScrollEffect(true));

    expect(document.body.style.paddingRight).toBe('15px');

    second.unmount();
    first.unmount();
  });

  describe('while a panel is still animating out', () => {
    let portal: HTMLElement;

    beforeEach(() => {
      jest.useFakeTimers();
      portal = document.createElement('div');
      portal.className = 'portal';
      document.body.appendChild(portal);
    });

    afterEach(() => {
      portal.remove();
      // Lets the pending unlock finish so the module does not carry the lock
      // into the next case.
      act(() => {
        jest.advanceTimersByTime(2000);
      });
      jest.useRealTimers();
    });

    it('should hold the lock past the fallback wait', () => {
      const { unmount } = renderHook(() => useDisableBodyScrollEffect(true));
      unmount();

      // The exit runs for ~450 ms: letting go at 300 ms would bring the
      // scrollbar back with the panel still on screen.
      act(() => {
        jest.advanceTimersByTime(400);
      });

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should let go once the panel is gone', async () => {
      const { unmount } = renderHook(() => useDisableBodyScrollEffect(true));
      unmount();

      portal.remove();
      await act(async () => {
        jest.advanceTimersByTime(400);
        // The observer reports from a microtask, so let it run.
        await Promise.resolve();
      });

      expect(document.body.style.overflow).toBe('unset');
    });

    it('should give up and let go rather than stay locked for good', () => {
      const { unmount } = renderHook(() => useDisableBodyScrollEffect(true));
      unmount();

      // A panel that never leaves the DOM must not keep the page locked.
      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(document.body.style.overflow).toBe('unset');
    });
  });
});
