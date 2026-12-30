/// <reference types="@testing-library/jest-dom" />

import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps } from 'react';
import DDropdown from '.';

describe('<DDropdown />', () => {
  const baseActions: ComponentProps<typeof DDropdown>['actions'] = [
    { label: 'Action 1', onClick: () => {} },
    { label: 'Action 2', onClick: () => {} },
    { label: 'Action 3', isDivider: true },
  ];

  const defaultInnerWidth = window.innerWidth;
  const defaultInnerHeight = window.innerHeight;

  // Several tests override window.innerWidth/innerHeight to simulate
  // different viewports; restore them here so a leftover value can't leak
  // into later tests (e.g. if a test throws before its own cleanup runs).
  afterEach(() => {
    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', {
      value: defaultInnerWidth,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, 'innerHeight', {
      value: defaultInnerHeight,
      configurable: true,
      writable: true,
    });
  });

  it('should render a DDropdown', () => {
    const props: ComponentProps<typeof DDropdown> = {
      className: 'custom-dropdown',
      actions: baseActions,
    };

    const { container } = render(
      <DDropdown {...props} />,
    );

    const dropdown = container.querySelector('.dropdown');
    const toggle = container.querySelector('button');

    expect(dropdown).toBeInTheDocument();
    expect(dropdown).toHaveClass('custom-dropdown');
    expect(toggle).toBeInTheDocument();
  });

  it.each(['down', 'up', 'start', 'end'] as const)(
    'should render the drop-%s class before the first open (no regression to drop-down default)',
    (placement) => {
      // The wrapper's `drop-*` class must reflect the requested `placement`
      // immediately, not just after the first open/measurement (which is
      // when `resolvedSide` used to be first computed).
      const { container } = render(
        <DDropdown actions={baseActions} placement={placement} />,
      );

      expect(container.querySelector('.dropdown')).toHaveClass(`drop-${placement}`);
    },
  );

  it('should render the drop-down class before the first open when placement is "auto"', () => {
    const { container } = render(
      <DDropdown actions={baseActions} placement="auto" />,
    );

    expect(container.querySelector('.dropdown')).toHaveClass('drop-down');
  });

  it('should name the default toggle in the given language', () => {
    render(<DDropdown actions={baseActions} toggleAriaLabel="Abrir acciones" />);

    expect(screen.getByRole('button', { name: 'Abrir acciones' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Toggle Dropdown')).not.toBeInTheDocument();
  });

  it('should keep the English name of the toggle without the prop', () => {
    render(<DDropdown actions={baseActions} />);

    expect(screen.getByRole('button', { name: 'Toggle Dropdown' })).toBeInTheDocument();
  });

  it('should render menu into document.body when asPortal is enabled', () => {
    const { container } = render(
      <DDropdown actions={baseActions} asPortal />,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));

    const menu = screen.getByRole('menu');
    expect(menu).toBeInTheDocument();
    expect(document.body.contains(menu)).toBe(true);
    expect(container.querySelector('[role="menu"]')).not.toBe(menu);
  });

  describe('the place of the menu on the z axis (#1468)', () => {
    it('should leave the z-index to the stylesheet', () => {
      render(<DDropdown actions={baseActions} />);
      fireEvent.click(screen.getByLabelText('Toggle Dropdown'));

      const menu = screen.getByRole('menu');
      // Written in line it always won over the stylesheet, and a menu drawn
      // in the body ended up behind the panel that held it.
      expect(menu.style.zIndex).toBe('');
      expect(menu).toHaveClass('d-dropdown-menu');
    });

    it('should mark the menu of asPortal, which is the one drawn in the body', () => {
      render(<DDropdown actions={baseActions} asPortal />);
      fireEvent.click(screen.getByLabelText('Toggle Dropdown'));

      expect(screen.getByRole('menu')).toHaveClass('d-dropdown-menu-portal');
    });

    it('should not mark it without asPortal, where it stays inside the trigger', () => {
      render(<DDropdown actions={baseActions} />);
      fireEvent.click(screen.getByLabelText('Toggle Dropdown'));

      expect(screen.getByRole('menu')).not.toHaveClass('d-dropdown-menu-portal');
    });
  });

  it('should close portal menu on outside click', () => {
    render(
      <DDropdown actions={baseActions} asPortal />,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should apply fixed pixel coords for start and end placements', () => {
    const toggleRect = {
      width: 40,
      height: 24,
      top: 100,
      right: 200,
      bottom: 124,
      left: 160,
      x: 160,
      y: 100,
      toJSON: () => ({}),
    };
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(toggleRect as DOMRect);

    const { container: startContainer } = render(
      <DDropdown actions={baseActions} placement="start" />,
    );
    fireEvent.click(screen.getAllByLabelText('Toggle Dropdown')[0]);
    const startMenu = screen.getAllByRole('menu')[0];
    expect(startMenu).toHaveStyle('position: fixed');
    expect(startMenu).toHaveStyle('top: 100px');
    expect(startContainer.querySelector('.dropdown')).toHaveClass('drop-start');

    const { container: endContainer } = render(
      <DDropdown actions={baseActions} placement="end" />,
    );
    fireEvent.click(screen.getAllByLabelText('Toggle Dropdown')[1]);
    const endMenu = screen.getAllByRole('menu')[1];
    expect(endMenu).toHaveStyle('position: fixed');
    expect(endMenu).toHaveStyle('top: 100px');
    expect(endMenu).toHaveStyle('left: 204px');
    expect(endContainer.querySelector('.dropdown')).toHaveClass('drop-end');

    jest.restoreAllMocks();
  });

  it('should flip to "up" when there is not enough space below the toggle', () => {
    Object.defineProperty(window, 'innerHeight', { value: 400, configurable: true });
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 40,
      height: 24,
      top: 380,
      right: 240,
      bottom: 404,
      left: 200,
      x: 200,
      y: 380,
      toJSON: () => ({}),
    } as DOMRect);

    const { container } = render(
      <DDropdown actions={baseActions} placement="down" />,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    expect(container.querySelector('.dropdown')).toHaveClass('drop-up');
    // Should sit above the toggle (top < toggle top), not below it.
    expect(Number((menu).style.top.replace('px', ''))).toBeLessThan(380);

    jest.restoreAllMocks();
  });

  it('should shift horizontally instead of overflowing the right edge of the viewport', () => {
    Object.defineProperty(window, 'innerWidth', { value: 500, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 1000, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 200,
          height: 96,
          top: 0,
          right: 200,
          bottom: 96,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 40,
        height: 24,
        top: 100,
        right: 480,
        bottom: 124,
        left: 440,
        x: 440,
        y: 100,
        toJSON: () => ({}),
      } as DOMRect;
    });

    const { container } = render(
      <DDropdown actions={baseActions} placement="down" />,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    expect(container.querySelector('.dropdown')).toHaveClass('drop-down');
    const left = Number((menu).style.left.replace('px', ''));
    // Menu must stay fully inside the viewport (no horizontal overflow/scroll).
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left + 200).toBeLessThanOrEqual(500);

    jest.restoreAllMocks();
  });

  it('should not flip to the horizontal axis when the vertical space is merely truncated (>= MIN_USABLE_SPACE)', () => {
    // Both above and below have less room than the full menu height, but
    // still at least MIN_USABLE_SPACE (120px) — since maxHeight/overflow-y
    // already truncates the menu in that case, it should stay on the
    // vertical axis instead of unnecessarily flipping sideways.
    Object.defineProperty(window, 'innerWidth', { value: 300, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 300, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 100,
          height: 250,
          top: 0,
          right: 100,
          bottom: 250,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 20,
        height: 20,
        top: 140,
        right: 30,
        bottom: 160,
        left: 10,
        x: 10,
        y: 140,
        toJSON: () => ({}),
      } as DOMRect;
    });

    const { container } = render(
      <DDropdown actions={baseActions} placement="down" />,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(container.querySelector('.dropdown')).toHaveClass('drop-down');

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should cap maxHeight to the actually available space instead of forcing MIN_USABLE_SPACE', () => {
    // The toggle sits close to the bottom of a short viewport, and there's
    // more room above than below, so the menu flips to "up" — but the
    // available space above is itself smaller than MIN_USABLE_SPACE (120px).
    // maxHeight must be capped to that real available space, not forced up
    // to MIN_USABLE_SPACE (which would overflow past the top of the
    // viewport).
    Object.defineProperty(window, 'innerWidth', { value: 100, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 100, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 60,
          height: 300,
          top: 0,
          right: 60,
          bottom: 300,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 20,
        height: 10,
        top: 80,
        right: 60,
        bottom: 90,
        left: 40,
        x: 40,
        y: 80,
        toJSON: () => ({}),
      } as DOMRect;
    });

    const { container } = render(
      <DDropdown actions={baseActions} placement="down" />,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    expect(container.querySelector('.dropdown')).toHaveClass('drop-up');
    // spaceAbove = 80, so maxHeight = 80 - GAP(4) - VIEWPORT_PADDING(8) = 68.
    expect(menu).toHaveStyle('max-height: 68px');

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should fall back to vertical placement when a centered toggle has no horizontal room', () => {
    // 320px-wide viewport with the toggle centered: neither `start` nor `end`
    // has enough space for the menu, so it must flip to the vertical axis.
    Object.defineProperty(window, 'innerWidth', { value: 320, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 568, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 160,
          height: 150,
          top: 0,
          right: 160,
          bottom: 150,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 40,
        height: 24,
        top: 200,
        right: 160,
        bottom: 224,
        left: 120,
        x: 120,
        y: 200,
        toJSON: () => ({}),
      } as DOMRect;
    });

    const { container } = render(
      <DDropdown actions={baseActions} placement="end" />,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    // Should have switched to the vertical axis instead of overflowing sideways.
    expect(container.querySelector('.dropdown')).toHaveClass('drop-down');
    const left = Number((menu).style.left.replace('px', ''));
    const top = Number((menu).style.top.replace('px', ''));
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left + 160).toBeLessThanOrEqual(320);
    expect(top).toBeGreaterThanOrEqual(224);

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should compute portal coordinates for end placement', () => {
    const { container } = render(
      <DDropdown actions={baseActions} asPortal placement="end" />,
    );

    const dropdown = container.querySelector('.dropdown') as HTMLDivElement;
    dropdown.getBoundingClientRect = () => ({
      width: 40,
      height: 24,
      top: 100,
      right: 200,
      bottom: 124,
      left: 160,
      x: 160,
      y: 100,
      toJSON: () => ({}),
    });

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));

    const menu = screen.getByRole('menu');
    expect(menu).toHaveStyle('position: fixed');
    expect(menu).toHaveStyle('top: 100px');
    expect(menu).toHaveStyle('left: 204px');
    expect(menu).toHaveStyle('min-width: 160px');
  });

  it('should align the menu to the right edge of the toggle when alignment is "end"', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 200,
          height: 100,
          top: 0,
          right: 200,
          bottom: 100,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 40,
        height: 24,
        top: 100,
        right: 440,
        bottom: 124,
        left: 400,
        x: 400,
        y: 100,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(<DDropdown actions={baseActions} placement="down" alignment="end" />);
    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    // Right edge of the menu (left + width) should align with the toggle's right edge.
    expect(menu).toHaveStyle('left: 240px');

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should center the menu on the toggle when alignment is "center"', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 200,
          height: 100,
          top: 0,
          right: 200,
          bottom: 100,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 40,
        height: 24,
        top: 100,
        right: 440,
        bottom: 124,
        left: 400,
        x: 400,
        y: 100,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(<DDropdown actions={baseActions} placement="down" alignment="center" />);
    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    // Center of the menu should align with the center of the toggle: 400 + 20 - 100 = 320.
    expect(menu).toHaveStyle('left: 320px');

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should fall back to start alignment when "end" alignment would overflow the left edge', () => {
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 200,
          height: 100,
          top: 0,
          right: 200,
          bottom: 100,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      // Toggle sits near the left edge of the viewport.
      return {
        width: 40,
        height: 24,
        top: 100,
        right: 50,
        bottom: 124,
        left: 10,
        x: 10,
        y: 100,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(<DDropdown actions={baseActions} placement="down" alignment="end" />);
    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    // Right-aligned (50 - 200 = -150) would overflow, so it falls back to the toggle's left edge.
    expect(menu).toHaveStyle('left: 10px');

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should keep a centered menu fully inside the viewport near an edge', () => {
    Object.defineProperty(window, 'innerWidth', { value: 300, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 100,
          height: 100,
          top: 0,
          right: 100,
          bottom: 100,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      // Toggle sits near the right edge of a narrow viewport.
      return {
        width: 40,
        height: 24,
        top: 100,
        right: 290,
        bottom: 124,
        left: 250,
        x: 250,
        y: 100,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(<DDropdown actions={baseActions} placement="down" alignment="center" />);
    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    const left = Number((menu).style.left.replace('px', ''));
    // Centering (250 + 20 - 50 = 220) would overflow the right edge, so it must shift left
    // enough to stay fully within the viewport.
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left + 100).toBeLessThanOrEqual(300);

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should clamp the menu horizontally for "start"/"end" placements when no side has enough room', () => {
    // Toggle squeezed in a corner where neither axis has enough space: the
    // resolved side stays horizontal, but `left` must still be clamped so the
    // menu never renders off-screen.
    Object.defineProperty(window, 'innerWidth', { value: 200, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 200, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 300,
          height: 300,
          top: 0,
          right: 300,
          bottom: 300,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 20,
        height: 20,
        top: 5,
        right: 25,
        bottom: 25,
        left: 5,
        x: 5,
        y: 5,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(<DDropdown actions={baseActions} placement="start" />);
    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    const left = Number((menu).style.left.replace('px', ''));
    expect(left).toBeGreaterThanOrEqual(0);

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should base "start"/"end" maxHeight on the remaining space below the computed top', () => {
    // The toggle sits near the bottom, so the menu shifts to align with the
    // toggle's bottom edge instead of its top. `maxHeight` must be derived
    // from the space actually remaining below that (shifted) `top`, not the
    // full viewport height, or the menu could overflow past the bottom edge.
    Object.defineProperty(window, 'innerWidth', { value: 1000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 400, configurable: true });
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 100,
          height: 200,
          top: 0,
          right: 100,
          bottom: 200,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 40,
        height: 24,
        top: 350,
        right: 540,
        bottom: 374,
        left: 500,
        x: 500,
        y: 350,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(<DDropdown actions={baseActions} placement="start" />);
    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    // top = toggleRect.bottom - menuHeight = 374 - 200 = 174.
    expect(menu).toHaveStyle('top: 174px');
    // maxHeight = viewportHeight - top - VIEWPORT_PADDING = 400 - 174 - 8 = 218.
    expect(menu).toHaveStyle('max-height: 218px');

    jest.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 768, configurable: true });
  });

  it('should detect a containing-block ancestor even with multiple `contain` keywords', () => {
    // `contain` computed values can combine keywords (e.g. "layout paint"),
    // not just a single one, and must still be detected as establishing a
    // new containing block for `position: fixed` descendants.
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') {
        return {
          width: 200,
          height: 100,
          top: 0,
          right: 200,
          bottom: 100,
          left: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      if (this.dataset.testid === 'ancestor') {
        return {
          width: 500,
          height: 500,
          top: 50,
          right: 530,
          bottom: 550,
          left: 30,
          x: 30,
          y: 50,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return {
        width: 40,
        height: 24,
        top: 150,
        right: 170,
        bottom: 174,
        left: 130,
        x: 130,
        y: 150,
        toJSON: () => ({}),
      } as DOMRect;
    });

    render(
      <div data-testid="ancestor" style={{ contain: 'layout paint' }}>
        <DDropdown actions={baseActions} placement="down" />
      </div>,
    );

    fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
    const menu = screen.getByRole('menu');
    // Without the offset correction this would be top: 178px / left: 130px
    // (the toggle's viewport-relative position); with it, the ancestor's
    // own offset (top: 50, left: 30) must be subtracted.
    expect(menu).toHaveStyle('top: 128px');
    expect(menu).toHaveStyle('left: 100px');

    jest.restoreAllMocks();
  });

  it.each(['down', 'up', 'start', 'end'] as const)(
    'should close the menu when the toggle scrolls completely out of the viewport (placement="%s")',
    async (placement) => {
      // Once the toggle itself is no longer visible, the menu must close
      // instead of staying pinned to a viewport edge (which would leave it
      // visible detached from the toggle that opened it), regardless of
      // which side it was placed on.
      let toggleTop = 300;
      jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function mockRect(
        this: HTMLElement,
      ) {
        if (this.getAttribute('role') === 'menu') {
          return {
            width: 200,
            height: 96,
            top: 0,
            right: 200,
            bottom: 96,
            left: 0,
            x: 0,
            y: 0,
            toJSON: () => ({}),
          } as DOMRect;
        }
        return {
          width: 40,
          height: 24,
          top: toggleTop,
          right: 440,
          bottom: toggleTop + 24,
          left: 400,
          x: 400,
          y: toggleTop,
          toJSON: () => ({}),
        } as DOMRect;
      });

      render(<DDropdown actions={baseActions} placement={placement} />);
      fireEvent.click(screen.getByLabelText('Toggle Dropdown'));
      expect(screen.getByRole('menu')).toBeInTheDocument();

      // Scroll the toggle completely above the viewport. Position updates on
      // scroll are throttled to one per animation frame, so flush it.
      toggleTop = -500;
      fireEvent.scroll(window);
      await act(async () => {
        await new Promise((resolve) => { requestAnimationFrame(resolve); });
      });

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();

      jest.restoreAllMocks();
    },
  );

  it('should keep the display behavior overridable via className instead of an inline style', () => {
    // The wrapper must not force `display` via an inline style (which always
    // wins over CSS), so consumers can override it through `className`.
    const { container } = render(
      <DDropdown actions={baseActions} />,
    );

    const dropdown = container.querySelector('.dropdown');
    expect(dropdown).toHaveClass('d-inline-block');
    expect(dropdown).not.toHaveAttribute('style');
  });
  describe('keyboard interaction', () => {
    // `role="menu"` promises the menu button pattern: Escape, arrow keys,
    // Home/End and focus moving into the menu when it opens from the keyboard.
    const menuActions: ComponentProps<typeof DDropdown>['actions'] = [
      { label: 'Edit', onClick: () => {} },
      { label: 'Archived', disabled: true, onClick: () => {} },
      { label: 'Separator', isDivider: true },
      { label: 'Delete', onClick: () => {} },
    ];

    const getToggle = () => screen.getByLabelText('Toggle Dropdown');
    const getItem = (name: string) => screen.getByRole('menuitem', { name });

    it('should expose menuitem and separator roles', () => {
      render(<DDropdown actions={menuActions} />);

      fireEvent.click(getToggle());

      expect(screen.getAllByRole('menuitem')).toHaveLength(3);
      expect(screen.getByRole('separator')).toHaveClass('dropdown-divider');
      // The separator must be a child of the list, not a stray <hr />.
      expect(screen.getByRole('separator').tagName).toBe('LI');
    });

    it('should expose a single tab stop on the first enabled action', () => {
      render(<DDropdown actions={menuActions} />);

      fireEvent.click(getToggle());

      expect(getItem('Edit')).toHaveAttribute('tabindex', '0');
      expect(getItem('Delete')).toHaveAttribute('tabindex', '-1');
    });

    it('should move focus to the first enabled action when opened with Enter', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} />);

      await user.tab();
      expect(getToggle()).toHaveFocus();

      await user.keyboard('{Enter}');

      expect(getItem('Edit')).toHaveFocus();
    });

    it('should not move focus into the menu when opened with the pointer', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} />);

      await user.click(getToggle());

      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(getToggle()).toHaveFocus();
    });

    it('should open with ArrowDown on the first action and with ArrowUp on the last one', async () => {
      const user = userEvent.setup();
      const { unmount } = render(<DDropdown actions={menuActions} />);

      await user.tab();
      await user.keyboard('{ArrowDown}');
      expect(getItem('Edit')).toHaveFocus();

      unmount();
      render(<DDropdown actions={menuActions} />);

      await user.tab();
      await user.keyboard('{ArrowUp}');
      expect(getItem('Delete')).toHaveFocus();
    });

    it('should cycle focus with the arrow keys, skipping disabled actions', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} />);

      await user.tab();
      await user.keyboard('{ArrowDown}');
      expect(getItem('Edit')).toHaveFocus();

      // 'Archived' is disabled, so it is skipped.
      await user.keyboard('{ArrowDown}');
      expect(getItem('Delete')).toHaveFocus();

      // Wraps around to the first one.
      await user.keyboard('{ArrowDown}');
      expect(getItem('Edit')).toHaveFocus();

      await user.keyboard('{ArrowUp}');
      expect(getItem('Delete')).toHaveFocus();
    });

    it('should move focus to the first and last action with Home and End', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} />);

      await user.tab();
      await user.keyboard('{ArrowDown}');

      await user.keyboard('{End}');
      expect(getItem('Delete')).toHaveFocus();

      await user.keyboard('{Home}');
      expect(getItem('Edit')).toHaveFocus();
    });

    it('should close with Escape and return focus to the toggle', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} />);

      await user.tab();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('menu')).toBeInTheDocument();

      await user.keyboard('{Escape}');

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(getToggle()).toHaveFocus();
    });

    it('should close with Escape pressed on the toggle', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} />);

      await user.click(getToggle());
      await user.keyboard('{Escape}');

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(getToggle()).toHaveFocus();
    });

    it('should leave the menu with Tab and return focus to the toggle', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} />);

      await user.tab();
      await user.keyboard('{ArrowDown}');

      await user.tab();

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(getToggle()).toHaveFocus();
    });

    it('should close a portal menu opened with the pointer when Tab is pressed', async () => {
      // Focus never entered the menu, so the toggle is the one that sees the
      // Tab: leaving the menu open would strand it at the end of <body>
      // while focus walks the rest of the page.
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} asPortal />);

      await user.click(getToggle());
      expect(screen.getByRole('menu')).toBeInTheDocument();

      await user.keyboard('{Tab}');

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(getToggle()).toHaveFocus();
    });

    it('should run the action, close the menu and return focus to the toggle on Enter', async () => {
      const user = userEvent.setup();
      const onClick = jest.fn();
      render(
        <DDropdown
          actions={[
            { label: 'Edit', onClick },
            { label: 'Delete', onClick: () => {} },
          ]}
        />,
      );

      await user.tab();
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{Enter}');

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(getToggle()).toHaveFocus();
    });

    it('should move focus into the portal menu when opened with the keyboard', async () => {
      const user = userEvent.setup();
      render(<DDropdown actions={menuActions} asPortal />);

      await user.tab();
      await user.keyboard('{ArrowDown}');

      const item = getItem('Edit');
      expect(document.body.contains(screen.getByRole('menu'))).toBe(true);
      expect(item).toHaveFocus();

      // And Escape brings focus back to the toggle, which the tab order no
      // longer reaches from the menu rendered at the end of <body>.
      await user.keyboard('{Escape}');
      expect(getToggle()).toHaveFocus();
    });

    it('should work with a custom toggle', async () => {
      const user = userEvent.setup();
      render(
        <DDropdown
          actions={menuActions}
          dropdownToggle={({ toggle }) => (
            <button type="button" onClick={toggle}>
              Custom Toggle
            </button>
          )}
        />,
      );

      const toggle = screen.getByRole('button', { name: 'Custom Toggle' });
      await user.tab();
      expect(toggle).toHaveFocus();

      await user.keyboard('{ArrowDown}');
      expect(getItem('Edit')).toHaveFocus();

      await user.keyboard('{Escape}');
      expect(toggle).toHaveFocus();
    });
  });
});
