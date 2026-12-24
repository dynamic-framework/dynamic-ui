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
import DTooltip from '../components/DTooltip';

type Payloads = {
  first: Record<string, never>;
  replacement: Record<string, never>;
  third: Record<string, never>;
  stacked: Record<string, never>;
  withTooltip: Record<string, never>;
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

/** Opens another panel on top, which is where the replacement happens. */
function StackingPanel({ name }: PortalProps) {
  const { openPortal } = useDPortalContext<Payloads>();
  return (
    <DModal name={name} ariaLabel="Stacked base">
      <button type="button" onClick={() => openPortal('first', {})}>Open on top</button>
    </DModal>
  );
}

/** `DTooltip` mounts its `FloatingPortal` into the body even while closed. */
function TooltipPanel({ name }: PortalProps) {
  return (
    <DModal name={name} ariaLabel="With tooltip">
      <DTooltip Component={<button type="button">Hint</button>} open>
        <a href="#somewhere">More</a>
      </DTooltip>
    </DModal>
  );
}

function Opener() {
  const { openPortal } = useDPortalContext<Payloads>();
  return <button type="button" onClick={() => openPortal('first', {})}>Open first</button>;
}

function TooltipOpener() {
  const { openPortal } = useDPortalContext<Payloads>();
  return <button type="button" onClick={() => openPortal('withTooltip', {})}>Open tooltip panel</button>;
}

function StackedOpener() {
  const { openPortal } = useDPortalContext<Payloads>();
  return <button type="button" onClick={() => openPortal('stacked', {})}>Open base</button>;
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

const renderStacked = () => render(
  <DContextProvider availablePortals={{
    stacked: StackingPanel,
    first: ReplacingPanel,
    replacement: ReplacementPanel,
    third: ThirdPanel,
  }}
  >
    <StackedOpener />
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

  // The panel underneath holds the trigger of the one being replaced, so
  // closing lifts its `inert` to give the focus back.
  it('should put back the inert of the panel underneath', async () => {
    renderStacked();
    fireEvent.click(screen.getByText('Open base'));
    await act(async () => {});

    const trigger = screen.getByText('Open on top');
    trigger.focus();
    fireEvent.click(trigger);
    await act(async () => {});
    expect(panel('stacked')).toHaveAttribute('inert');

    // Replacing the top panel from inside itself.
    fireEvent.click(screen.getByText('Replace'));
    await act(async () => {});

    expect(panel('stacked')).toHaveAttribute('inert');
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

describe('a panel holding a floating portal', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  // The floating portal is a sibling of the portal node in the body, created
  // before the provider takes its snapshot of what the background is.
  it('should leave the floating content of an open panel reachable', async () => {
    render(
      <DContextProvider availablePortals={{ withTooltip: TooltipPanel }}>
        <TooltipOpener />
      </DContextProvider>,
    );
    fireEvent.click(screen.getByText('Open tooltip panel'));
    await act(async () => {});

    const floating = document.querySelector('[data-floating-ui-portal]');
    expect(floating).toBeInTheDocument();
    expect(floating).not.toHaveAttribute('inert');
  });
});
