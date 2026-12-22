/// <reference types="@testing-library/jest-dom" />

import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';

import { DContextProvider } from './DContext';
import { useDPortalContext, type PortalProps } from './DPortalContext';
// Importing `DModal` is what registers the animated stack, and the animated
// stack is what keeps a closed panel mounted while it leaves. These cases are
// about those extra panels, so they live apart from `DPortalContext.spec.tsx`,
// which runs on the static renderer.
import DModal from '../components/DModal';

type Payloads = {
  first: Record<string, never>;
  replacement: Record<string, never>;
  third: Record<string, never>;
};

/** Closes itself and opens another panel within the same event. */
function ReplacingPanel({ name }: PortalProps) {
  const { closePortal, openPortal } = useDPortalContext<Payloads>();
  return (
    <DModal name={name} ariaLabel="First">
      <button
        type="button"
        onClick={() => {
          closePortal();
          openPortal('replacement', {});
        }}
      >
        Replace
      </button>
    </DModal>
  );
}

function ReplacementPanel({ name }: PortalProps) {
  const { openPortal } = useDPortalContext<Payloads>();
  return (
    <DModal name={name} ariaLabel="Replacement">
      <button type="button" onClick={() => openPortal('third', {})}>Open third</button>
    </DModal>
  );
}

function ThirdPanel({ name }: PortalProps) {
  return <DModal name={name} ariaLabel="Third"><span>Third</span></DModal>;
}

function Opener() {
  const { openPortal } = useDPortalContext<Payloads>();
  return <button type="button" onClick={() => openPortal('first', {})}>Open first</button>;
}

const renderPortals = () => render(
  <DContextProvider availablePortals={{
    first: ReplacingPanel,
    replacement: ReplacementPanel,
    third: ThirdPanel,
  }}
  >
    <Opener />
  </DContextProvider>,
);

const panel = (name: string) => document.getElementById(name) as HTMLElement;

describe('a panel replaced within one event', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  // The panel on its way out stays mounted *before* the live one, so counting
  // positions among the mounted panels marks the wrong one.
  it('should leave the live panel reachable and the one below it inert', async () => {
    renderPortals();
    fireEvent.click(screen.getByText('Open first'));
    await act(async () => {});

    fireEvent.click(screen.getByText('Replace'));
    await act(async () => {});
    expect(panel('replacement')).not.toHaveAttribute('inert');

    // Stacking on top of the replacement is what used to mark it: by then the
    // panel on its way out is still mounted ahead of both.
    fireEvent.click(screen.getByText('Open third'));
    await act(async () => {});

    expect(panel('third')).not.toHaveAttribute('inert');
    expect(panel('replacement')).toHaveAttribute('inert');
  });

  it('should keep the page behind out of reach', async () => {
    const { container } = renderPortals();
    // Focused on purpose: `closePortal` gives the focus back to whoever
    // opened the panel, and lifts the `inert` of whatever holds it to do so.
    // That trigger is the page button, so this is what exposes the page.
    const open = screen.getByText('Open first');
    open.focus();
    fireEvent.click(open);
    await act(async () => {});
    expect(container).toHaveAttribute('inert');

    // The replacement opens with the stack the same length as before, so
    // nothing else puts that `inert` back.
    fireEvent.click(screen.getByText('Replace'));
    await act(async () => {});

    expect(container).toHaveAttribute('inert');
  });
});
