/// <reference types="@testing-library/jest-dom" />

import { act, render, screen } from '@testing-library/react';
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

const renderContainer = (store: ConfirmModalStore, lockScroll?: boolean) => {
  const portalNode = document.createElement('div');
  portalNode.id = NODE_ID;
  document.body.appendChild(portalNode);

  return render(
    <ConfirmModalStoreContext.Provider value={store}>
      {/* Stands in for the page behind, which the focus must not reach. */}
      <button type="button">Delete item</button>
      <DConfirmModalContainer nodeId={NODE_ID} lockScroll={lockScroll} />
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
});
