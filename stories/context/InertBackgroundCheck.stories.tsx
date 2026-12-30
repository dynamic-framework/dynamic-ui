/* eslint-disable max-len */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import {
  DButton,
  DConfirmModalContainer,
  DContextProvider,
  DDropdown,
  DModal,
  DOffcanvas,
  DToastContainer,
  DTooltip,
  type PortalProps,
  useConfirmModal,
  useDPortalContext,
  useDToast,
} from '../../src';

/**
 * TEMPORARY: manual checks for #1426, the inert background. To be deleted.
 *
 * What to look at in the devtools, on `<body>` and its children:
 *
 * - `inert` — out of the accessibility tree and out of the focus order.
 * - `data-d-inert-page` — this library marked that element as background.
 * - `data-d-inert-panel="<token>"` — a stacked panel below the top one, with
 *   the token of the provider that marked it.
 * - `data-d-inert-demands` on `<body>` — how many callers want the page out,
 *   counted across every copy of the library.
 *
 * `#d-portal` holds the panels and is never marked. The empty
 * `[data-floating-ui-portal]` divs are tooltips that have not opened yet.
 *
 * Two things that do not work, and neither is about `inert`:
 *
 * - The menu of a `DDropdown` with `asPortal` inside a panel is painted
 *   behind it: the menu carries an inline `z-index: 1050` and the modal sits
 *   at `1055`, so `elementFromPoint` over the menu returns the modal. Out of
 *   the tree it is fine — the menu is never marked — but it cannot be seen.
 * - A toast raised with a panel open stays inside the inert page, because
 *   `DToastContainer` does not use a portal. It is #1425, and the button is
 *   here to see it.
 */
const meta = {
  title: 'Context/Inert Background Check',
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type Payloads = {
  detail: { title: string };
  nested: { title: string };
  replacement: { title: string };
  drawer: { title: string };
};

const DROPDOWN_ACTIONS = [
  { label: 'Download', onClick: () => {} },
  { label: 'Share', onClick: () => {} },
  { isDivider: true, label: '' },
  { label: 'Delete', color: 'danger' as const, onClick: () => {} },
];

/**
 * Raises a toast, which `DToastContainer` draws where it is mounted and not
 * in a portal: with a panel open it lands inside the inert page, which is
 * #1425.
 */
function RaiseToast({ label }: { label: string }) {
  const { toast } = useDToast();
  return (
    <DButton
      text={label}
      variant="outline"
      color="secondary"
      onClick={() => toast(
        { title: 'Saved', description: 'Raised with a panel open.', color: 'success' },
        { duration: 20000 },
      )}
    />
  );
}

/** The panel with everything in it: tooltip, dropdown in a portal, panels on top, a confirmation. */
function DetailModal({ name, payload }: PortalProps<Payloads['detail']>) {
  const { closePortal, openPortal } = useDPortalContext<Payloads>();
  const confirm = useConfirmModal({
    title: 'Delete the document?',
    message: 'The confirmation is drawn by its own container, which asks for the inert page on its own.',
    confirmLabel: 'Delete',
    confirmColor: 'danger',
    onConfirm: () => {},
  });

  return (
    <DModal name={name} ariaLabel={payload.title} centered>
      <DModal.Header onClose={closePortal} showCloseButton>
        <h5 className="fw-semibold">{payload.title}</h5>
      </DModal.Header>
      <DModal.Body className="d-flex flex-column gap-3">
        <p className="mb-0">
          While this dialog is open, nothing of the page behind may be read with a virtual
          cursor or reached with Tab.
        </p>
        <div className="d-flex align-items-center gap-2">
          <DTooltip Component={<DButton text="Tooltip inside" variant="outline" />}>
            Esto es un tooltip!
          </DTooltip>
          <DDropdown actions={DROPDOWN_ACTIONS} asPortal />
          <RaiseToast label="Toast from the panel" />
        </div>
        <p className="text-muted small mb-0">
          Both draw their own div in the body with the panel already open, and have to stay
          reachable.
        </p>
      </DModal.Body>
      <DModal.Footer className="justify-content-between">
        <DButton
          text="Confirmation on top"
          color="secondary"
          variant="outline"
          onClick={confirm.open}
        />
        <div className="d-flex gap-2">
          <DButton
            text="Modal on top"
            variant="outline"
            onClick={() => openPortal('nested', { title: 'Modal on top' })}
          />
          <DButton
            text="Drawer on top"
            variant="outline"
            onClick={() => openPortal('drawer', { title: 'Drawer on top' })}
          />
          <DButton
            text="Replace this one"
            color="secondary"
            onClick={() => {
              closePortal();
              openPortal('replacement', { title: 'Replacement panel' });
            }}
          />
        </div>
      </DModal.Footer>
    </DModal>
  );
}

/** The panel on top, with a tooltip of its own. */
function NestedModal({ name, payload }: PortalProps<Payloads['nested']>) {
  const { closePortal } = useDPortalContext<Payloads>();
  return (
    <DModal name={name} ariaLabel={payload.title} centered size="sm">
      <DModal.Header onClose={closePortal} showCloseButton>
        <h5 className="fw-semibold">{payload.title}</h5>
      </DModal.Header>
      <DModal.Body className="d-flex flex-column gap-3">
        <p className="mb-0">The panel underneath has to be inert while this one is up.</p>
        <DTooltip Component={<DButton text="Tooltip of the one on top" variant="outline" />}>
          Esto es un tooltip!
        </DTooltip>
      </DModal.Body>
      <DModal.Footer>
        <DButton text="Close" onClick={closePortal} className="ms-auto" />
      </DModal.Footer>
    </DModal>
  );
}

function ReplacementModal({ name, payload }: PortalProps<Payloads['replacement']>) {
  const { closePortal } = useDPortalContext<Payloads>();
  return (
    <DModal name={name} ariaLabel={payload.title} centered size="sm">
      <DModal.Header onClose={closePortal} showCloseButton>
        <h5 className="fw-semibold">{payload.title}</h5>
      </DModal.Header>
      <DModal.Body>
        <p className="mb-0">
          The one it replaced stays mounted while it animates out, and that is the one that has
          to be inert — never this one.
        </p>
      </DModal.Body>
      <DModal.Footer>
        <DButton text="Close" onClick={closePortal} className="ms-auto" />
      </DModal.Footer>
    </DModal>
  );
}

/** An offcanvas on top, to mix both kinds of panel in one stack. */
function Drawer({ name, payload }: PortalProps<Payloads['drawer']>) {
  const { closePortal } = useDPortalContext<Payloads>();
  return (
    <DOffcanvas name={name} ariaLabel={payload.title} openFrom="end">
      <DOffcanvas.Header onClose={closePortal} showCloseButton>
        <h5 className="fw-semibold">{payload.title}</h5>
      </DOffcanvas.Header>
      <DOffcanvas.Body>
        <p className="mb-0">The modal underneath leaves the tree while this is up.</p>
      </DOffcanvas.Body>
      <DOffcanvas.Footer className="justify-content-end">
        <DButton text="Close" onClick={closePortal} />
      </DOffcanvas.Footer>
    </DOffcanvas>
  );
}

const PORTALS = {
  detail: DetailModal,
  nested: NestedModal,
  replacement: ReplacementModal,
  drawer: Drawer,
};

function OpenDetail({ label = 'Open the panel' }: { label?: string }) {
  const { openPortal } = useDPortalContext<Payloads>();
  return (
    <DButton text={label} onClick={() => openPortal('detail', { title: label })} />
  );
}

/** Opens a panel a few seconds later, to get two providers up at once. */
function DelayedOpen({ label }: { label: string }) {
  const { openPortal } = useDPortalContext<Payloads>();
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      const next = countdown - 1;
      setCountdown(next);
      if (next === 0) {
        openPortal('detail', { title: label });
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, label, openPortal]);

  return (
    <DButton
      text={countdown > 0 ? `${label} in ${countdown}s` : `${label} in 3s`}
      variant="outline"
      onClick={() => setCountdown(3)}
    />
  );
}

/** The page behind, with content of its own to check against. */
function PageContent({ children }: { children?: ReactNode }) {
  return (
    <div className="p-4 d-flex flex-column gap-3" id="page-content">
      <h4 className="mb-0">Page behind</h4>
      <p className="mb-0">
        Everything here leaves the accessibility tree while a panel is open: this text, the
        link and the controls below.
      </p>
      <div className="d-flex align-items-center gap-3">
        {children}
        <a href="#somewhere">A link of the page</a>
        <DTooltip
          Component={<DButton text="Tooltip of the page" variant="outline" color="secondary" />}
          placement="right"
        >
          Esto es un tooltip!
        </DTooltip>
      </div>
    </div>
  );
}

/**
 * One provider, with panels inside panels.
 *
 * Open the panel and from it the modal on top, the drawer, the confirmation
 * or the replacement. In the devtools: the children of `<body>` take `inert`
 * and `data-d-inert-page`, `#d-portal` never does, and inside it the panels
 * below the top one take `data-d-inert-panel`. The tooltip and the dropdown
 * of the live panel draw into the body and stay reachable; the tooltip of the
 * page, if it was open, goes out with the page.
 */
export const Playground: Story = {
  render: () => (
    <DContextProvider<Payloads> availablePortals={PORTALS}>
      <PageContent>
        <OpenDetail />
        <RaiseToast label="Toast from the page" />
      </PageContent>
      <DConfirmModalContainer nodeId="d-portal" />
      <DToastContainer position="top-right" />
    </DContextProvider>
  ),
};

/**
 * Two providers sharing the portal node, which is what two micro frontends on
 * one page look like.
 *
 * Press «Open B in 3s» and then «Open A»: the second trigger sits behind the
 * dialog of the first one, so it opens on a timer. With both up, neither of
 * the two live panels may carry `inert`, and `data-d-inert-demands` is `2`.
 */
export const TwoProvidersOnTheSharedNode: Story = {
  render: () => (
    <div className="p-4 d-flex gap-3">
      <DContextProvider<Payloads> availablePortals={PORTALS}>
        <div className="card p-3 d-flex flex-column gap-2">
          <h6 className="mb-0">Provider A</h6>
          <OpenDetail label="Open A" />
          <DelayedOpen label="Open A" />
        </div>
        {/* One per provider: each `DContextProvider` brings its own store. */}
        <DConfirmModalContainer nodeId="d-portal" />
        <DToastContainer position="top-right" />
      </DContextProvider>
      <DContextProvider<Payloads> availablePortals={PORTALS}>
        <div className="card p-3 d-flex flex-column gap-2">
          <h6 className="mb-0">Provider B</h6>
          <OpenDetail label="Open B" />
          <DelayedOpen label="Open B" />
        </div>
        <DConfirmModalContainer nodeId="d-portal" />
        <DToastContainer position="bottom-right" />
      </DContextProvider>
    </div>
  ),
};

/**
 * A `portalName` is a DOM id, so a `:` is valid in it. Mounting this provider
 * used to throw before any panel was opened; the node here is `#portal:billing`.
 */
export const PortalNameWithColon: Story = {
  render: () => (
    <DContextProvider<Payloads> portalName="portal:billing" availablePortals={PORTALS}>
      <PageContent>
        <OpenDetail />
        <RaiseToast label="Toast from the page" />
      </PageContent>
      {/* The node of this provider, colon included. */}
      <DConfirmModalContainer nodeId="portal:billing" />
      <DToastContainer position="top-right" />
    </DContextProvider>
  ),
};
