/// <reference types="@testing-library/jest-dom" />

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useMemo, useRef, useState } from 'react';
import useMenuKeyboardNavigation from '../useMenuKeyboardNavigation';

type HarnessItem = {
  label: string;
  disabled?: boolean;
  isSeparator?: boolean;
};

type HarnessProps = {
  items?: HarnessItem[];
  canFocusItems?: boolean;
  /** Renders the trigger as an `aria-disabled` link, which stays focusable. */
  triggerDisabled?: boolean;
  /** The trigger handles the keys itself and prevents their default. */
  triggerHandlesKeys?: boolean;
};

const defaultItems: HarnessItem[] = [
  { label: 'Edit' },
  { label: 'Archived', disabled: true },
  { label: 'Separator', isSeparator: true },
  { label: 'Delete' },
];

/**
 * Minimal menu button: the hook owns focus and the keys, the component owns
 * the markup. It mirrors what a consumer has to wire up.
 */
function MenuHarness(
  {
    items = defaultItems,
    canFocusItems = true,
    triggerDisabled = false,
    triggerHandlesKeys = false,
  }: HarnessProps,
) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const focusableIndexes = useMemo(() => items.reduce<number[]>((acc, item, index) => {
    if (!item.isSeparator && !item.disabled) acc.push(index);
    return acc;
  }, []), [items]);

  const {
    getItemProps,
    menuProps,
    triggerProps,
    closeMenu,
  } = useMenuKeyboardNavigation({
    open,
    setOpen,
    focusableIndexes,
    menuRef,
    triggerRef,
    canFocusItems,
  });

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={triggerRef}
      onKeyDown={triggerProps.onKeyDown}
      onMouseDown={triggerProps.onMouseDown}
      onClick={triggerProps.onClick}
    >
      {triggerDisabled ? (
        <a
          href="/somewhere"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-disabled="true"
          onClick={(event) => event.preventDefault()}
        >
          Trigger
        </a>
      ) : (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          onKeyDown={(event) => { if (triggerHandlesKeys) event.preventDefault(); }}
        >
          Trigger
        </button>
      )}
      {open && (
        <ul ref={menuRef} role="menu" onKeyDown={menuProps.onKeyDown}>
          {items.map((item, index) => (item.isSeparator ? (
            <li key={item.label} role="separator" />
          ) : (
            <li key={item.label} role="none">
              <button
                {...getItemProps(index)}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => closeMenu(true)}
              >
                {item.label}
              </button>
            </li>
          )))}
        </ul>
      )}
    </div>
  );
}

describe('useMenuKeyboardNavigation', () => {
  const getTrigger = () => screen.getByRole('button', { name: 'Trigger' });
  const getItem = (name: string) => screen.getByRole('menuitem', { name });

  it('should open with Enter and move focus to the first enabled item', async () => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    await user.tab();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(getItem('Edit')).toHaveFocus();
  });

  it('should leave focus on the trigger when opened with the pointer', async () => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    await user.click(getTrigger());

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(getTrigger()).toHaveFocus();
  });

  it('should open on the first item with ArrowDown and on the last one with ArrowUp', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<MenuHarness />);

    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(getItem('Edit')).toHaveFocus();

    unmount();
    render(<MenuHarness />);

    await user.tab();
    await user.keyboard('{ArrowUp}');
    expect(getItem('Delete')).toHaveFocus();
  });

  it('should cycle focus with the arrow keys, skipping the disabled items', async () => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(getItem('Edit')).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(getItem('Delete')).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(getItem('Edit')).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(getItem('Delete')).toHaveFocus();
  });

  it('should move focus to the first and last item with Home and End', async () => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    await user.tab();
    await user.keyboard('{ArrowDown}');

    await user.keyboard('{End}');
    expect(getItem('Delete')).toHaveFocus();

    await user.keyboard('{Home}');
    expect(getItem('Edit')).toHaveFocus();
  });

  it('should keep a single tab stop that follows the focused item', async () => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    await user.click(getTrigger());
    expect(getItem('Edit')).toHaveAttribute('tabindex', '0');
    expect(getItem('Delete')).toHaveAttribute('tabindex', '-1');

    await user.keyboard('{ArrowUp}');
    expect(getItem('Edit')).toHaveAttribute('tabindex', '-1');
    expect(getItem('Delete')).toHaveAttribute('tabindex', '0');
  });

  it.each(['{Escape}', '{Tab}'])('should close with %s and return focus to the trigger', async (key) => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.keyboard(key);

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(getTrigger()).toHaveFocus();
  });

  it('should close with Escape pressed on the trigger', async () => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    await user.click(getTrigger());
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(getTrigger()).toHaveFocus();
  });

  it('should wait for canFocusItems before moving focus into the menu', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<MenuHarness canFocusItems={false} />);

    await user.tab();
    await user.keyboard('{ArrowDown}');

    // The menu is rendered, but it cannot take focus yet (it is being
    // measured, hidden), so focus stays on the trigger.
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(getTrigger()).toHaveFocus();

    rerender(<MenuHarness canFocusItems />);

    expect(getItem('Edit')).toHaveFocus();
  });

  it('should do nothing when there are no focusable items', async () => {
    const user = userEvent.setup();
    render(<MenuHarness items={[{ label: 'Only', disabled: true }]} />);

    await user.tab();
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{End}');

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(getTrigger()).toHaveFocus();
  });
  it('should close the menu with Tab pressed on the trigger', async () => {
    const user = userEvent.setup();
    render(<MenuHarness />);

    // Opened with the pointer, focus never entered the menu, so its own
    // handler cannot see the Tab.
    await user.click(getTrigger());
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.keyboard('{Tab}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(getTrigger()).toHaveFocus();
  });

  it('should move focus into the menu on a synthesized click on the trigger', () => {
    render(<MenuHarness />);

    // A screen reader activates the trigger without an Enter/Space keydown.
    fireEvent.click(getTrigger(), { detail: 0 });

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(getItem('Edit')).toHaveFocus();
  });

  it('should ignore the keys of a trigger rendered as disabled', async () => {
    const user = userEvent.setup();
    render(<MenuHarness triggerDisabled />);

    await user.tab();
    expect(screen.getByRole('link', { name: 'Trigger' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should ignore the keys the trigger already handled', async () => {
    const user = userEvent.setup();
    render(<MenuHarness triggerHandlesKeys />);

    await user.tab();
    await user.keyboard('{ArrowDown}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('should move the tab stop to the first enabled item when the active one is disabled', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<MenuHarness />);

    await user.tab();
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{End}');
    expect(getItem('Delete')).toHaveAttribute('tabindex', '0');

    rerender(
      <MenuHarness
        items={[
          { label: 'Edit' },
          { label: 'Archived', disabled: true },
          { label: 'Separator', isSeparator: true },
          { label: 'Delete', disabled: true },
        ]}
      />,
    );

    // The menu always keeps a tab stop, on an enabled item.
    expect(getItem('Edit')).toHaveAttribute('tabindex', '0');
  });
});
