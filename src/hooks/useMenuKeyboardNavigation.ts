import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import getKeyboardFocusableElements from '../utils/getKeyboardFocusableElements';

type MenuEdge = 'first' | 'last';

type Props = {
  /** Whether the menu is currently open. */
  open: boolean;
  /** Opens or closes the menu (the trigger keys and the dismiss keys call it). */
  setOpen: (open: boolean) => void;
  /**
   * Indexes of the entries that can take focus, in DOM order. Separators and
   * disabled entries are left out: the menu pattern moves focus only between
   * the enabled items. Memoize it, it is a dependency of the handlers.
   */
  focusableIndexes: number[];
  /** The menu element, used to tell apart the events coming from inside it. */
  menuRef: React.RefObject<HTMLElement | null>;
  /**
   * Wrapper around the trigger. Focus returns to the first focusable element
   * in it (excluding the menu) whenever the menu is dismissed from the
   * keyboard, so the trigger can be rendered by the consumer.
   */
  triggerRef: React.RefObject<HTMLElement | null>;
  /**
   * `false` while the menu is rendered but cannot take focus yet (a menu
   * being measured is usually hidden, and a hidden element cannot be
   * focused). Focus moves in as soon as it turns `true`.
   */
  canFocusItems?: boolean;
  /** Runs right before the menu is opened from the keyboard. */
  onBeforeOpen?: () => void;
};

type MenuItemProps = {
  ref: (element: HTMLElement | null) => void;
  tabIndex: number;
  onFocus: () => void;
};

type MenuKeyboardNavigation = {
  /** Index of the item that currently has focus, `-1` when none has it. */
  activeIndex: number;
  /** Props for each entry: roving tabindex, ref and focus tracking. */
  getItemProps: (index: number) => MenuItemProps;
  /** Props for the element holding `role="menu"`. */
  menuProps: { onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void };
  /** Props for the wrapper around the trigger. */
  triggerProps: {
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
    onMouseDown: () => void;
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
  };
  /** Closes the menu, optionally returning focus to the trigger. */
  closeMenu: (returnFocus?: boolean) => void;
  /** Moves focus to the item at `index` (an index in the entries list). */
  focusItemAt: (index: number) => void;
};

/**
 * Keyboard interaction of the menu button pattern, for a trigger that opens a
 * list of `role="menuitem"` entries (WAI-ARIA Authoring Practices):
 *
 * - On the trigger: `Enter`/`Space` open the menu on its first enabled item,
 *   `ArrowDown`/`ArrowUp` open it on the first/last one, and `Escape` closes
 *   an open menu. Opening it with the pointer leaves focus on the trigger.
 * - On the menu: `ArrowDown`/`ArrowUp` move focus between the enabled items
 *   (wrapping around), `Home`/`End` go to the first/last one, and `Escape`
 *   closes it.
 * - The open menu is a single tab stop (roving tabindex), so `Tab` closes it
 *   and returns focus to the trigger instead of walking through the items.
 *   This is what keeps a menu rendered in a portal — at the end of `<body>`,
 *   far from its trigger in the tab order — usable with the keyboard.
 *
 * Rendering, positioning and the roles themselves stay with the component:
 * this hook only owns focus and the keys.
 */
export default function useMenuKeyboardNavigation(
  {
    open,
    setOpen,
    focusableIndexes,
    menuRef,
    triggerRef,
    canFocusItems = true,
    onBeforeOpen,
  }: Props,
): MenuKeyboardNavigation {
  // Refs on the rendered entries, keyed by their index in the entries list.
  const itemRefs = useRef<Record<number, HTMLElement | null>>({});
  // Which item takes focus once the menu is open: set when the menu is opened
  // from the keyboard, left `null` when it is opened with a pointer.
  const pendingFocusRef = useRef<MenuEdge | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const focusItemAt = useCallback((index: number) => {
    setActiveIndex(index);
    itemRefs.current[index]?.focus();
  }, []);

  const focusEdgeItem = useCallback((edge: MenuEdge) => {
    const index = edge === 'first'
      ? focusableIndexes[0]
      : focusableIndexes[focusableIndexes.length - 1];
    if (index !== undefined) focusItemAt(index);
  }, [focusableIndexes, focusItemAt]);

  // Arrow keys wrap around (last → first and first → last).
  const moveFocus = useCallback((direction: 1 | -1) => {
    if (focusableIndexes.length === 0) return;
    const current = focusableIndexes.indexOf(activeIndex);
    let next: number;
    if (current === -1) {
      next = direction === 1 ? 0 : focusableIndexes.length - 1;
    } else {
      next = (current + direction + focusableIndexes.length) % focusableIndexes.length;
    }
    focusItemAt(focusableIndexes[next]);
  }, [activeIndex, focusableIndexes, focusItemAt]);

  // The trigger may be rendered by the consumer, so the element to return
  // focus to is looked up inside its wrapper. When the menu is not in a
  // portal it lives in that wrapper too, hence the filter.
  const focusTrigger = useCallback(() => {
    const [triggerElement] = getKeyboardFocusableElements(triggerRef.current ?? undefined)
      .filter((element) => !menuRef.current?.contains(element));
    triggerElement?.focus();
  }, [menuRef, triggerRef]);

  // `returnFocus` is what the pattern expects whenever the menu is dismissed
  // from the keyboard: focus goes back to the trigger instead of being
  // dropped on `<body>`.
  const closeMenu = useCallback((returnFocus = false) => {
    pendingFocusRef.current = null;
    setActiveIndex(-1);
    setOpen(false);
    if (returnFocus) focusTrigger();
  }, [focusTrigger, setOpen]);

  const handleMenuKeyDown = useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(-1);
        break;
      case 'Home':
        event.preventDefault();
        focusEdgeItem('first');
        break;
      case 'End':
        event.preventDefault();
        focusEdgeItem('last');
        break;
      case 'Escape':
      case 'Tab':
        // Escape dismisses the menu, and Tab leaves it because an open menu
        // is a single tab stop; both return focus to the trigger. Stopping
        // propagation keeps an Escape aimed at the menu from also closing a
        // modal or an offcanvas containing it.
        event.preventDefault();
        event.stopPropagation();
        closeMenu(true);
        break;
      default:
        break;
    }
  }, [closeMenu, focusEdgeItem, moveFocus]);

  const handleTriggerKeyDown = useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    // Outside a portal the menu is a descendant of the wrapper, and its own
    // handler already dealt with the event.
    if (menuRef.current?.contains(event.target as Node)) return;
    // Leave alone what the consumer already handled, and what a disabled
    // trigger received: an `aria-disabled` element stays focusable, so it
    // still gets the keys even though it must not act on them.
    if (event.defaultPrevented) return;
    if ((event.target as HTMLElement | null)?.closest('[disabled], [aria-disabled="true"]')) {
      return;
    }
    if (event.key === 'Tab' && open) {
      // Focus is still on the trigger (the menu was opened with the pointer,
      // or it has no enabled items), so the menu's own handler never sees
      // the Tab. Dismiss it here instead of walking the page with the menu
      // open, which a menu rendered in a portal would stay behind.
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const edge = event.key === 'ArrowDown' ? 'first' : 'last';
      if (open) {
        focusEdgeItem(edge);
      } else {
        pendingFocusRef.current = edge;
        onBeforeOpen?.();
        setOpen(true);
      }
      return;
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && !open) {
      // The trigger turns these into a click on its own; this only records
      // that the menu is being opened from the keyboard, so focus moves into
      // it once it can take focus.
      pendingFocusRef.current = 'first';
    }
  }, [closeMenu, focusEdgeItem, menuRef, onBeforeOpen, open, setOpen]);

  const handleTriggerClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
    // A screen reader can activate the trigger with a synthesized click
    // (`detail === 0`) without sending an Enter/Space keydown first. There is
    // no pointer behind it, so it opens the menu like the keyboard does.
    if (!open && event.detail === 0) pendingFocusRef.current = 'first';
  }, [open]);

  // Moves focus into the menu when it was opened from the keyboard.
  useEffect(() => {
    if (!open) {
      // The menu may close before it ever becomes focusable, so the pending
      // focus must not leak into the next opening.
      pendingFocusRef.current = null;
      return;
    }
    if (!canFocusItems || !pendingFocusRef.current) return;
    const edge = pendingFocusRef.current;
    pendingFocusRef.current = null;
    focusEdgeItem(edge);
  }, [open, canFocusItems, focusEdgeItem]);

  // Roving tabindex: the menu exposes a single tab stop, and the arrow keys
  // move focus inside it. Before any interaction the stop sits on the first
  // enabled item.
  // `activeIndex` can fall out of the list when the entries change (the
  // focused item is removed or becomes disabled), so it is only reused while
  // it still points at an enabled item.
  const tabStopIndex = focusableIndexes.includes(activeIndex)
    ? activeIndex
    : focusableIndexes[0];

  const getItemProps = useCallback((index: number): MenuItemProps => ({
    ref: (element: HTMLElement | null) => { itemRefs.current[index] = element; },
    tabIndex: index === tabStopIndex ? 0 : -1,
    onFocus: () => setActiveIndex(index),
  }), [tabStopIndex]);

  return {
    activeIndex,
    getItemProps,
    menuProps: { onKeyDown: handleMenuKeyDown },
    triggerProps: {
      onKeyDown: handleTriggerKeyDown,
      // Opening with the pointer must not move focus into the menu.
      onMouseDown: () => { pendingFocusRef.current = null; },
      onClick: handleTriggerClick,
    },
    closeMenu,
    focusItemAt,
  };
}
