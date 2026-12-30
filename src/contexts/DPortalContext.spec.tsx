import { useEffect } from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import '@testing-library/jest-dom';

import { DContextProvider } from './DContext';
import { useDPortalContext, type PortalProps } from './DPortalContext';

type Payloads = { example: { title: string }; second: { title: string } };

function ExamplePortal({ name, payload }: PortalProps<Payloads['example']>) {
  // `id={name}` is what `DModal` and `DOffcanvas` do, and what lets the
  // provider tell the live top panel from the ones on their way out.
  return <div className="portal" id={name}>{payload.title}</div>;
}

function Opener() {
  const { openPortal, closePortal } = useDPortalContext<Payloads>();
  return (
    <>
      <button type="button" onClick={() => openPortal('example', { title: 'Portal content' })}>Open</button>
      <button type="button" onClick={closePortal}>Close</button>
    </>
  );
}

/**
 * A portal that opens another one from inside itself, which is what stacking
 * looks like in practice: the trigger of the second portal lives in the first
 * one and is still mounted when the second closes.
 */
function ParentPortal({ name, payload }: PortalProps<Payloads['example']>) {
  const { openPortal } = useDPortalContext<Payloads>();
  return (
    <div className="portal" id={name}>
      {payload.title}
      <button type="button" onClick={() => openPortal('second', { title: 'Second portal' })}>Open second</button>
    </div>
  );
}

/** The only page-level trigger: the second portal is opened from the first. */
function StackedOpener() {
  const { openPortal } = useDPortalContext<Payloads>();
  return (
    <button type="button" onClick={() => openPortal('example', { title: 'First portal' })}>Open first</button>
  );
}

/**
 * Two providers on the same `portalName` — the default one — with the second
 * mounted on demand, which is what a page looks like when a widget or a route
 * mounts its own `DContextProvider` after the first one opened a panel.
 */
function TwoProviders({ second }: { second: boolean }) {
  return (
    <>
      <DContextProvider availablePortals={{ example: ExamplePortal }}>
        <Opener />
      </DContextProvider>
      {second && (
        <DContextProvider availablePortals={{ example: ExamplePortal }}>
          <span>Second provider</span>
        </DContextProvider>
      )}
    </>
  );
}

/** Two providers on the shared node, each with a panel of its own to open. */
function TwoOpeners() {
  return (
    <>
      <DContextProvider availablePortals={{ example: ExamplePortal }}>
        <div data-testid="first-provider"><Opener /></div>
      </DContextProvider>
      <DContextProvider availablePortals={{ example: ExamplePortal }}>
        <div data-testid="second-provider"><Opener /></div>
      </DContextProvider>
    </>
  );
}

function renderWithPortals() {
  return render(
    <DContextProvider availablePortals={{ example: ExamplePortal }}>
      <Opener />
    </DContextProvider>,
  );
}

describe('DPortalContextProvider', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it.each([
    ['without availablePortals', undefined],
    ['with an empty availablePortals', {}],
  ])('does not render the portal stack %s', async (_, availablePortals) => {
    render(
      <DContextProvider availablePortals={availablePortals}>
        <span>Content</span>
      </DContextProvider>,
    );
    await act(async () => {});
    expect(document.getElementById('d-portal')).toBeEmptyDOMElement();
  });

  it('opens and closes synchronously in the same tick', () => {
    renderWithPortals();
    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByText('Portal content')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Close'));
    expect(document.querySelector('#d-portal .portal')).not.toBeInTheDocument();
  });

  it('keeps an open portal closable when availablePortals is emptied', () => {
    const { rerender } = renderWithPortals();
    fireEvent.click(screen.getByText('Open'));

    rerender(
      <DContextProvider availablePortals={{}}>
        <Opener />
      </DContextProvider>,
    );
    expect(screen.getByText('Portal content')).toBeInTheDocument();
    expect(document.querySelector('#d-portal .backdrop')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(document.querySelector('#d-portal .portal')).not.toBeInTheDocument();
    expect(document.getElementById('d-portal')).toBeEmptyDOMElement();
  });

  it('opens a portal only once when opened from an effect', async () => {
    function EffectOpener() {
      const { openPortal, stack } = useDPortalContext<Payloads>();
      useEffect(() => {
        openPortal('example', { title: 'Portal content' });
      }, [openPortal]);
      return <span>{`Open portals: ${stack.length}`}</span>;
    }
    render(
      <DContextProvider availablePortals={{ example: ExamplePortal }}>
        <EffectOpener />
      </DContextProvider>,
    );
    await screen.findByText('Portal content');
    await act(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 0); });
    });
    expect(screen.getByText('Open portals: 1')).toBeInTheDocument();
  });

  it('renders the portal component once it is opened', async () => {
    renderWithPortals();
    fireEvent.click(screen.getByText('Open'));
    expect(await screen.findByText('Portal content')).toBeInTheDocument();
    expect(document.querySelector('#d-portal .backdrop')).toBeInTheDocument();
  });

  // The exit animation keeps the closed portal mounted for ~450ms.
  it('closes the portal with closePortal and with Escape', async () => {
    renderWithPortals();
    fireEvent.click(screen.getByText('Open'));
    await screen.findByText('Portal content');

    fireEvent.click(screen.getByText('Close'));
    await waitFor(() => expect(document.querySelector('#d-portal .portal')).not.toBeInTheDocument());

    fireEvent.click(screen.getByText('Open'));
    await screen.findByText('Portal content');
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(document.querySelector('#d-portal .portal')).not.toBeInTheDocument());
  });

  // #1293 — closing used to leave the focus on `<body>`, so a keyboard or
  // screen reader user lost their place and had to walk the page again.
  describe('the focus goes back to whoever opened the portal', () => {
    it.each([
      ['closePortal', () => fireEvent.click(screen.getByText('Close'))],
      ['Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
    ])('restores it when closing with %s', async (_, close) => {
      renderWithPortals();
      const open = screen.getByText('Open');
      open.focus();
      fireEvent.click(open);
      await screen.findByText('Portal content');
      expect(open).not.toHaveFocus();

      close();
      await waitFor(() => expect(document.querySelector('#d-portal .portal')).not.toBeInTheDocument());
      expect(open).toHaveFocus();
    });

    it('gives each stacked portal back its own trigger', async () => {
      render(
        <DContextProvider availablePortals={{ example: ParentPortal, second: ExamplePortal }}>
          <StackedOpener />
        </DContextProvider>,
      );
      const first = screen.getByText('Open first');
      first.focus();
      fireEvent.click(first);
      await screen.findByText('First portal');

      // The trigger of the second portal is inside the first one.
      const second = screen.getByText('Open second');
      second.focus();
      fireEvent.click(second);
      await screen.findByText('Second portal');

      // Closing the child goes back into the parent, which is still open: this
      // is the level that a page-level trigger would never exercise.
      fireEvent.keyDown(window, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByText('Second portal')).not.toBeInTheDocument());
      expect(screen.getByText('First portal')).toBeInTheDocument();
      expect(second).toHaveFocus();

      // And closing the parent goes back out to the page.
      fireEvent.keyDown(window, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByText('First portal')).not.toBeInTheDocument());
      expect(first).toHaveFocus();
    });

    it('does not move the focus when the trigger is gone', async () => {
      renderWithPortals();
      // A trigger that leaves the document while the portal is open. It is
      // created here rather than taken from the render so that removing it
      // does not fight React over a node it owns.
      const trigger = document.createElement('button');
      document.body.appendChild(trigger);
      trigger.focus();

      // The click does not move the focus, so this is the active element when
      // the portal opens and therefore the one that gets stored.
      fireEvent.click(screen.getByText('Open'));
      await screen.findByText('Portal content');
      trigger.remove();

      fireEvent.click(screen.getByText('Close'));
      await waitFor(() => expect(document.querySelector('#d-portal .portal')).not.toBeInTheDocument());
      // Focusing a detached element silently drops the focus; nothing moves.
      expect(document.activeElement).toBe(document.body);
    });
  });
  // #1420 — a `portalName` is shared: it has a default value and each micro
  // frontend mounts its own provider. Mounting one used to replace the node,
  // so the open panels of the others left the document while their stack went
  // on holding them: Escape no longer found them and the provider gave them
  // for open.
  describe('with another provider on the same portalName', () => {
    it('keeps the open panel of the first one when the second mounts', async () => {
      const { rerender } = render(<TwoProviders second={false} />);
      fireEvent.click(screen.getByText('Open'));
      await screen.findByText('Portal content');
      const node = document.getElementById('d-portal');

      rerender(<TwoProviders second />);
      await act(async () => {});

      expect(screen.getByText('Second provider')).toBeInTheDocument();
      expect(document.getElementById('d-portal')).toBe(node);
      expect(screen.getByText('Portal content')).toBeInTheDocument();
      expect(document.body.style.overflow).toBe('hidden');

      // And the provider still finds it: this is what Escape stopped doing.
      fireEvent.keyDown(window, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByText('Portal content')).not.toBeInTheDocument());
    });

    it('removes the node with the last provider and not before', async () => {
      const { rerender, unmount } = render(<TwoProviders second />);
      fireEvent.click(screen.getByText('Open'));
      await screen.findByText('Portal content');

      rerender(<TwoProviders second={false} />);
      await act(async () => {});

      expect(document.getElementById('d-portal')).not.toBeNull();
      expect(screen.getByText('Portal content')).toBeInTheDocument();

      unmount();
      expect(document.getElementById('d-portal')).toBeNull();
    });

    it('holds the body scroll while any provider has a panel open', async () => {
      const { rerender } = render(<TwoProviders second />);
      fireEvent.click(screen.getByText('Open'));
      await screen.findByText('Portal content');
      expect(document.body.style.overflow).toBe('hidden');

      // The other provider has nothing open, so neither mounting nor
      // unmounting it may give the scroll back.
      rerender(<TwoProviders second={false} />);
      await act(async () => {});
      expect(document.body.style.overflow).toBe('hidden');

      fireEvent.click(screen.getByText('Close'));
      await waitFor(() => expect(document.body.style.overflow).toBe('unset'));
    });
  });

  describe('with a portalName that is not a valid selector', () => {
    it('mounts with a name such as "portal:billing"', () => {
      // A `portalName` is a DOM id, where `:` is allowed; interpolated into a
      // selector it reads as a pseudo-class and throws, and the effect that
      // did it runs on every render, so the provider crashed on mount.
      expect(() => render(
        <DContextProvider portalName="portal:billing" availablePortals={{ example: ExamplePortal }}>
          <Opener />
        </DContextProvider>,
      )).not.toThrow();

      expect(document.getElementById('portal:billing')).not.toBeNull();
    });

    it('opens and closes a panel with that name', async () => {
      render(
        <DContextProvider portalName="portal:billing" availablePortals={{ example: ExamplePortal }}>
          <Opener />
        </DContextProvider>,
      );

      fireEvent.click(screen.getByText('Open'));
      await screen.findByText('Portal content');

      fireEvent.keyDown(window, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByText('Portal content')).not.toBeInTheDocument());
    });
  });

  describe('with two providers each holding a panel on the shared node', () => {
    it('leaves both live panels reachable', async () => {
      render(<TwoOpeners />);
      const [openFirst, openSecond] = screen.getAllByText('Open');

      fireEvent.click(openFirst);
      fireEvent.click(openSecond);
      await act(async () => {});

      // Each provider only knows its own stack: reading the panels from the
      // shared node handed it the other one's, which it took for a panel
      // below its top and marked inert — the other user's live dialog.
      const panels = Array.from(document.querySelectorAll('.d-portal .portal'));
      expect(panels).toHaveLength(2);
      panels.forEach((panel) => expect(panel).not.toHaveAttribute('inert'));
    });

    it('does not give back the marks of the other one when it mounts with nothing open', async () => {
      function StackedAndMaybeSecond({ second }: { second: boolean }) {
        return (
          <>
            <DContextProvider availablePortals={{ example: ParentPortal, second: ExamplePortal }}>
              <StackedOpener />
            </DContextProvider>
            {second && (
              <DContextProvider availablePortals={{ example: ExamplePortal }}>
                <span>Second provider</span>
              </DContextProvider>
            )}
          </>
        );
      }

      const { rerender } = render(<StackedAndMaybeSecond second={false} />);
      fireEvent.click(screen.getByText('Open first'));
      await screen.findByText('First portal');
      fireEvent.click(screen.getByText('Open second'));
      await act(async () => {});

      const below = document.getElementById('example') as HTMLElement;
      expect(below).toHaveAttribute('inert');

      // The provider that mounts with nothing open used to clear the marks of
      // the one that does have a stack, because both keyed them by the name
      // of the node they share.
      rerender(<StackedAndMaybeSecond second />);
      await act(async () => {});

      expect(below).toHaveAttribute('inert');
    });
  });

  // #1417 — `aria-modal` alone did not keep assistive technology out of the
  // page behind an open panel.
  describe('the content behind an open panel leaves the accessibility tree', () => {
    it('marks the siblings of the portal node, and only while a panel is open', async () => {
      const { container } = renderWithPortals();
      expect(container).not.toHaveAttribute('inert');

      fireEvent.click(screen.getByText('Open'));
      await screen.findByText('Portal content');
      expect(container).toHaveAttribute('inert');
      expect(document.getElementById('d-portal')).not.toHaveAttribute('inert');

      fireEvent.click(screen.getByText('Close'));
      await waitFor(() => expect(container).not.toHaveAttribute('inert'));
    });

    // `PortalNameIsolation` in the stories mounts two providers that register
    // the same portal name, so both panels carry the same id at once.
    it('keeps each provider to the panels of its own scope', async () => {
      render(
        <>
          <DContextProvider portalName="portal-scope-a" availablePortals={{ example: ExamplePortal }}>
            <Opener />
          </DContextProvider>
          <DContextProvider portalName="portal-scope-b" availablePortals={{ example: ExamplePortal }}>
            <Opener />
          </DContextProvider>
        </>,
      );
      const [openA, openB] = screen.getAllByText('Open');
      fireEvent.click(openA);
      fireEvent.click(openB);
      await act(async () => {});

      // Looking the top panel up across the whole document would hand the
      // second provider the first one's panel, and it would mark its own.
      expect(document.querySelector('#portal-scope-a .portal')).not.toHaveAttribute('inert');
      expect(document.querySelector('#portal-scope-b .portal')).not.toHaveAttribute('inert');
    });

    it('leaves only the top panel reachable when they stack', async () => {
      render(
        <DContextProvider availablePortals={{ example: ParentPortal, second: ExamplePortal }}>
          <StackedOpener />
        </DContextProvider>,
      );
      fireEvent.click(screen.getByText('Open first'));
      const parent = await screen.findByText('First portal');
      expect(parent).not.toHaveAttribute('inert');

      fireEvent.click(screen.getByText('Open second'));
      await screen.findByText('Second portal');
      expect(parent).toHaveAttribute('inert');

      // Back to a single panel: the one underneath takes over and comes back.
      fireEvent.keyDown(window, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByText('Second portal')).not.toBeInTheDocument());
      expect(parent).not.toHaveAttribute('inert');
    });
  });
});
