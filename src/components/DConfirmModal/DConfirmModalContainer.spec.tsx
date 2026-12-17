/// <reference types="@testing-library/jest-dom" />

import { act, render, screen } from '@testing-library/react';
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
});
