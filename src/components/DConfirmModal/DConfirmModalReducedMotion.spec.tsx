/// <reference types="@testing-library/jest-dom" />

import {
  act,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

// framer-motion reads the preference once per process, the first time a
// component asks for it, so the mock goes in before anything renders. That is
// also why this case lives in its own file.
window.matchMedia = jest.fn().mockImplementation((query: string) => ({
  matches: query.includes('prefers-reduced-motion'),
  media: query,
  onchange: null,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
})) as typeof window.matchMedia;

// eslint-disable-next-line import/first
import DConfirmModalContainer from './DConfirmModalContainer';
// eslint-disable-next-line import/first
import {
  ConfirmModalStoreContext,
  createConfirmModalStore,
  type ConfirmModalEntry,
} from './confirmModalStore';

jest.mock('../../contexts', () => ({
  useDContext: () => ({
    iconMap: { xLg: 'x-lg-icon' },
    icon: { familyClass: 'bi', familyPrefix: 'bi' },
  }),
}));

const NODE_ID = 'd-portal';

const buildEntry = (): ConfirmModalEntry => ({
  id: 'confirm-modal',
  onConfirm: jest.fn(),
  onConfirmAction: jest.fn().mockResolvedValue(undefined),
  onCloseAction: jest.fn(),
});

describe('<DConfirmModalContainer /> under prefers-reduced-motion', () => {
  afterEach(() => {
    document.getElementById(NODE_ID)?.remove();
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  });

  // #1419 — "Con `prefers-reduced-motion: reduce`, el cierre no espera una
  // animación."
  it('should take the dialog out without waiting for the exit animation', async () => {
    const portalNode = document.createElement('div');
    portalNode.id = NODE_ID;
    document.body.appendChild(portalNode);
    const store = createConfirmModalStore();

    render(
      <ConfirmModalStoreContext.Provider value={store}>
        <DConfirmModalContainer nodeId={NODE_ID} />
      </ConfirmModalStoreContext.Provider>,
    );

    act(() => {
      store.push(buildEntry());
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      store.remove('confirm-modal');
    });

    // The animated exit takes ~450 ms between the two layers, so this window
    // only closes if the preference removed every duration and delay.
    await waitFor(
      () => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
      { timeout: 200 },
    );
  });
});
