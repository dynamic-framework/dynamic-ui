/// <reference types="@testing-library/jest-dom" />

import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DConfirmModalContainer from './DConfirmModalContainer';
import {
  ConfirmModalStoreContext,
  createConfirmModalStore,
  type ConfirmModalEntry,
  type ConfirmModalStore,
} from './confirmModalStore';

jest.mock('../../contexts', () => ({
  useDContext: () => ({
    iconMap: {
      xLg: 'x-lg-icon',
    },
    icon: {
      familyClass: 'bi',
      familyPrefix: 'bi',
    },
  }),
}));

const NODE_ID = 'd-portal';

const buildEntry = (overrides: Partial<ConfirmModalEntry> = {}): ConfirmModalEntry => ({
  id: 'confirm-modal',
  onConfirm: jest.fn(),
  onConfirmAction: jest.fn().mockResolvedValue(undefined),
  onCloseAction: jest.fn(),
  ...overrides,
});

const renderContainer = (
  store: ConfirmModalStore,
  lockScroll?: boolean,
  staticBackdrop?: boolean,
) => {
  const portalNode = document.createElement('div');
  portalNode.id = NODE_ID;
  document.body.appendChild(portalNode);

  return render(
    <ConfirmModalStoreContext.Provider value={store}>
      {/* Stands in for the page behind, which the focus must not reach. */}
      <button type="button">Delete item</button>
      <DConfirmModalContainer
        nodeId={NODE_ID}
        lockScroll={lockScroll}
        staticBackdrop={staticBackdrop}
      />
    </ConfirmModalStoreContext.Provider>,
  );
};

describe('<DConfirmModalContainer />', () => {
  afterEach(() => {
    document.getElementById(NODE_ID)?.remove();
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  });

  it('should render the confirm modal pushed to the store', () => {
    const store = createConfirmModalStore();
    renderContainer(store);

    act(() => {
      store.push(buildEntry({ title: 'Delete item' }));
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should keep the modal mounted after removing the last entry so it can animate out', () => {
    const store = createConfirmModalStore();
    renderContainer(store);

    act(() => {
      store.push(buildEntry());
    });

    act(() => {
      store.remove('confirm-modal');
    });

    // `AnimatePresence` keeps the entry mounted while its exit animation runs:
    // an immediate unmount would mean no exit animation at all.
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should lock the body scroll while a confirm modal is open', () => {
    const store = createConfirmModalStore();
    renderContainer(store);

    expect(document.body.style.overflow).not.toBe('hidden');

    act(() => {
      store.push(buildEntry());
    });

    expect(document.body.style.overflow).toBe('hidden');
  });

  it('should not lock the body scroll when lockScroll is false', () => {
    const store = createConfirmModalStore();
    renderContainer(store, false);

    act(() => {
      store.push(buildEntry());
    });

    expect(document.body.style.overflow).not.toBe('hidden');
  });
  // The confirm modal does not go through the portal stack, so the Tab loop in
  // `DPortalContext` never covered it and the focus walked out to the page.
  describe('the focus stays inside while it is open', () => {
    const openOne = (store: ConfirmModalStore) => {
      renderContainer(store);
      act(() => {
        store.push(buildEntry());
      });
      return {
        close: screen.getByRole('button', { name: 'Close' }),
        confirm: screen.getByRole('button', { name: 'Confirm' }),
      };
    };

    it('should send Tab from the last element back to the first', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { close, confirm } = openOne(store);

      confirm.focus();
      await user.tab();

      expect(close).toHaveFocus();
    });

    it('should send Shift+Tab from the first element back to the last', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { close, confirm } = openOne(store);

      close.focus();
      await user.tab({ shift: true });

      expect(confirm).toHaveFocus();
    });

    it('should bring the focus back when it is already outside', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { close } = openOne(store);

      screen.getByRole('button', { name: 'Delete item' }).focus();
      await user.tab();

      expect(close).toHaveFocus();
    });
  });
  // Clicking outside did nothing, but only because the dialog sits one
  // z-index above its own backdrop and swallowed every click. The dismissal
  // is now a decision of the component.
  describe('dismissal by clicking outside', () => {
    const openOne = (
      store: ConfirmModalStore,
      { containerStaticBackdrop, entryStaticBackdrop }: {
        containerStaticBackdrop?: boolean;
        entryStaticBackdrop?: boolean;
      } = {},
    ) => {
      renderContainer(store, undefined, containerStaticBackdrop);
      const onDismissAction = jest.fn();
      act(() => {
        store.push(buildEntry({
          onDismissAction,
          ...entryStaticBackdrop !== undefined && { staticBackdrop: entryStaticBackdrop },
        }));
      });
      return { onDismissAction };
    };

    const layer = (selector: string) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`No element matched ${selector}`);
      return element as HTMLElement;
    };

    it('should keep the dialog open without passing anything', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { onDismissAction } = openOne(store);

      await user.click(layer('.backdrop'));
      await user.click(layer('.modal'));

      expect(onDismissAction).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should close with staticBackdrop false on the container', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { onDismissAction } = openOne(store, { containerStaticBackdrop: false });

      await user.click(layer('.backdrop'));

      expect(onDismissAction).toHaveBeenCalledTimes(1);
    });

    it('should let the entry turn the dismissal on over a static container', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { onDismissAction } = openOne(store, {
        containerStaticBackdrop: true,
        entryStaticBackdrop: false,
      });

      await user.click(layer('.backdrop'));

      expect(onDismissAction).toHaveBeenCalledTimes(1);
    });

    it('should let the entry turn the dismissal off over a non-static container', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { onDismissAction } = openOne(store, {
        containerStaticBackdrop: false,
        entryStaticBackdrop: true,
      });

      await user.click(layer('.backdrop'));

      expect(onDismissAction).not.toHaveBeenCalled();
    });

    it.each([
      ['the backdrop', '.backdrop'],
      ['the modal layer above it', '.modal'],
    ])('should dismiss from %s, whichever the z-index puts on top', async (_name, selector) => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { onDismissAction } = openOne(store, { containerStaticBackdrop: false });

      await user.click(layer(selector));

      expect(onDismissAction).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['the dialog box', '.modal-dialog'],
      ['the content', '.modal-content'],
      ['the body', '.d-confirm-modal-body'],
    ])('should not dismiss from inside: %s', async (_name, selector) => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { onDismissAction } = openOne(store, { containerStaticBackdrop: false });

      await user.click(layer(selector));

      expect(onDismissAction).not.toHaveBeenCalled();
    });

    it.each([
      ['inside and ends outside', '.d-confirm-modal-body', '.modal'],
      ['outside and ends inside', '.modal', '.d-confirm-modal-body'],
    ])('should not dismiss when the press starts %s', async (_name, from, to) => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      const { onDismissAction } = openOne(store, { containerStaticBackdrop: false });

      // The browser sends the click of a drag to the common ancestor, `.modal`.
      fireEvent.mouseDown(layer(from));
      fireEvent.mouseUp(layer(to));
      fireEvent.click(layer('.modal'));
      expect(onDismissAction).not.toHaveBeenCalled();

      await user.click(layer('.modal'));
      expect(onDismissAction).toHaveBeenCalledTimes(1);
    });

    it('should fall back to onCloseAction for an entry pushed without onDismissAction', async () => {
      const user = userEvent.setup();
      const store = createConfirmModalStore();
      renderContainer(store, undefined, false);
      const onCloseAction = jest.fn();
      act(() => {
        store.push(buildEntry({ onCloseAction }));
      });

      await user.click(layer('.backdrop'));

      expect(onCloseAction).toHaveBeenCalledTimes(1);
    });

    it('should write the resolved value on the dialog, which says what it does', () => {
      const store = createConfirmModalStore();
      openOne(store, { containerStaticBackdrop: false });

      expect(screen.getByRole('dialog')).not.toHaveAttribute('data-bs-backdrop');

      const other = createConfirmModalStore();
      openOne(other);

      expect(screen.getAllByRole('dialog')[1]).toHaveAttribute('data-bs-backdrop', 'static');
    });
  });
});
