/* eslint-disable max-len */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import {
  DButton,
  DButtonIcon,
  DConfirmModalContainer,
  DContextProvider,
  DDatePicker,
  DDropdown,
  DInputPin,
  DModal,
  DOffcanvas,
  DOtp,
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
      <DOffcanvas.Body className="d-flex flex-column gap-3">
        <p className="mb-0">The modal underneath leaves the tree while this is up.</p>
        {/* #1468: the menu is drawn in the body and has to paint over the drawer. */}
        <DDropdown actions={DROPDOWN_ACTIONS} asPortal />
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

/* ------------------------------------------------------------------ *
 * The other half of the temporary checks: the names, titles and ids
 * that reach — or used to be dropped by — the element that is rendered.
 * ------------------------------------------------------------------ */

/** One case, with what to check written next to it. */
function Case({ title, check, children }: { title: string; check: string; children: ReactNode }) {
  return (
    <div className="card p-3 d-flex flex-column gap-2" style={{ minWidth: '320px' }}>
      <h6 className="mb-0">{title}</h6>
      <p className="text-muted small mb-1">{check}</p>
      <div className="d-flex align-items-center gap-2">{children}</div>
    </div>
  );
}

/**
 * Props that used to be dropped on the way to the element (#1449, #1448).
 *
 * With `href`, `DButton` and `DButtonIcon` render an `<a>` and used to drop
 * everything they had collected for the `<button>`. Inspect each anchor:
 *
 * - The link carries `id`, `title`, `tabindex`, `aria-describedby` and
 *   `data-probe`, and fires `onFocus` — focus it with Tab and the counter
 *   next to it moves.
 * - It does **not** carry `form`, `name`, `value` or `type`, which only mean
 *   something on a button.
 * - The icon button with `disabled` really is disabled, and Tab walks past
 *   it; the one with `id` carries it on the `<button>`, not only on the
 *   anchor.
 */
export const PropsThatReachTheAnchor: Story = {
  render: function Render() {
    const [focusCount, setFocusCount] = useState(0);

    return (
      <DContextProvider>
        <div className="p-4 d-flex flex-wrap gap-3 align-items-start">
          <Case
            title="DButton with href"
            check="Inspect the <a>: id, title, tabindex, aria-describedby and data-probe are there; form, name, value and type are not."
          >
            <span id="anchor-note" className="visually-hidden">Opens the detail of the document</span>
            <DButton
              text="Link button"
              href="#detail"
              id="anchor-button"
              title="Opens the detail"
              tabIndex={0}
              aria-describedby="anchor-note"
              data-probe="x"
              onFocus={() => setFocusCount((count) => count + 1)}
              form="checkout"
              name="action"
              value="go"
              type="submit"
            />
            <span className="badge text-bg-secondary">
              onFocus:
              {' '}
              {focusCount}
            </span>
          </Case>

          <Case
            title="DButtonIcon with href"
            check="The link takes its name from title, and carries tabindex and data-probe."
          >
            <DButtonIcon
              icon="ExternalLink"
              href="#detail"
              title="Open in a new page"
              tabIndex={0}
              data-probe="x"
            />
          </Case>

          <Case
            title="DButtonIcon disabled and with id"
            check="The first one is really disabled and Tab walks past it; the second carries id on the <button>."
          >
            <DButtonIcon icon="Trash2" aria-label="Delete" disabled />
            <DButtonIcon icon="Pencil" aria-label="Edit" id="edit-button" />
          </Case>
        </div>
      </DContextProvider>
    );
  },
};

type TranslatedPayloads = {
  modal: Record<string, never>;
  drawer: Record<string, never>;
};

function TranslatedModal({ name }: PortalProps) {
  const { closePortal } = useDPortalContext<TranslatedPayloads>();
  return (
    <DModal name={name} ariaLabel="Diálogo traducido" centered>
      <DModal.Header onClose={closePortal} showCloseButton closeAriaLabel="Cerrar">
        <h5 className="fw-semibold">Diálogo traducido</h5>
      </DModal.Header>
      <DModal.Body>
        <p className="mb-0">El botón de cierre se llama «Cerrar», no «Close».</p>
      </DModal.Body>
    </DModal>
  );
}

function TranslatedDrawer({ name }: PortalProps) {
  const { closePortal } = useDPortalContext<TranslatedPayloads>();
  return (
    <DOffcanvas name={name} ariaLabel="Panel traducido" openFrom="end">
      <DOffcanvas.Header onClose={closePortal} showCloseButton closeAriaLabel="Cerrar">
        <h5 className="fw-semibold">Panel traducido</h5>
      </DOffcanvas.Header>
      <DOffcanvas.Body>
        <p className="mb-0">El botón de cierre se llama «Cerrar», no «Close».</p>
      </DOffcanvas.Body>
    </DOffcanvas>
  );
}

function OpenTranslated({ label, portal }: { label: string; portal: 'modal' | 'drawer' }) {
  const { openPortal } = useDPortalContext<TranslatedPayloads>();
  return <DButton text={label} onClick={() => openPortal(portal, {})} />;
}

/**
 * Texts that were written in English in the code and now take a prop (#1447).
 *
 * Everything here is named in Spanish: open each panel and read the name of
 * its close button, and of the dropdown toggle, with the accessibility pane
 * or a screen reader. Without the props they would read «Close» and «Toggle
 * Dropdown».
 */
export const TranslatedNames: Story = {
  render: () => (
    <DContextProvider<TranslatedPayloads>
      portalName="portal-translated"
      availablePortals={{ modal: TranslatedModal, drawer: TranslatedDrawer }}
    >
      <div className="p-4 d-flex flex-wrap gap-3 align-items-start">
        <Case
          title="DDropdown toggleAriaLabel"
          check="The toggle is named «Abrir acciones», not «Toggle Dropdown»."
        >
          <DDropdown actions={DROPDOWN_ACTIONS} toggleAriaLabel="Abrir acciones" />
        </Case>

        <Case
          title="DModal.Header closeAriaLabel"
          check="The X of the dialog is named «Cerrar»."
        >
          <OpenTranslated label="Open the modal" portal="modal" />
        </Case>

        <Case
          title="DOffcanvas.Header closeAriaLabel"
          check="The X of the drawer is named «Cerrar»."
        >
          <OpenTranslated label="Open the drawer" portal="drawer" />
        </Case>
      </div>
    </DContextProvider>
  ),
};

/**
 * Fields, their descriptions and the names of their parts (#1443, #1447).
 *
 * - The date field carries the `inputId` that was asked for, its label points
 *   at it, the hint is its accessible description and the invalid state is
 *   announced with `aria-invalid`.
 * - The year picker names its two buttons in Spanish.
 * - Each character of the pin, and each field of the OTP, is named with the
 *   whole phrase, so the word order is the one of the language.
 * - The countdown of the OTP is written by the consumer.
 */
export const FieldsAndTheirDescriptions: Story = {
  render: () => (
    <DContextProvider>
      <div className="p-4 d-flex flex-wrap gap-3 align-items-start">
        <Case
          title="DDatePicker: inputId, inputHint and invalid"
          check="The field is #fecha, the label points at it, «Día hábil» is its description and aria-invalid is true."
        >
          <div style={{ minWidth: '260px' }}>
            <DDatePicker
              inputLabel="Fecha"
              inputId="fecha"
              inputHint="Día hábil"
              invalid
              onChange={() => {}}
            />
          </div>
        </Case>

        <Case
          title="DDatePicker: the buttons of the year picker"
          check="Open it: the two arrows are named «Año anterior» and «Año siguiente»."
        >
          <div style={{ minWidth: '260px' }}>
            <DDatePicker
              inputLabel="Año"
              inputId="anio"
              showYearPicker
              headerPrevYearAriaLabel="Año anterior"
              headerNextYearAriaLabel="Año siguiente"
              onChange={() => {}}
            />
          </div>
        </Case>

        <Case
          title="DInputPin: inputAriaLabel"
          check="Each box is named «Dígito 1 de 4», with the word order of the language."
        >
          <DInputPin
            characters={4}
            inputAriaLabel={(index, total) => `Dígito ${index} de ${total}`}
          />
        </Case>

        <Case
          title="DOtp: countdown and the name of its fields"
          check="The countdown reads «Reenviar en Ns» and each field is named «Dígito N de 4»."
        >
          <div style={{ minWidth: '320px' }}>
            <DOtp
              action={() => {}}
              otpSize={4}
              seconds={30}
              texts={{
                title: 'Ingresa el código que te enviamos.',
                submit: 'Continuar',
                resendText: 'Reenviar',
                invalidCode: 'Código inválido',
                contact: '¿Problemas? Escríbenos',
                countdown: (secondsLeft) => (secondsLeft > 0
                  ? `¿No recibiste el código? Reenviar en ${secondsLeft}s`
                  : '¿No recibiste el código?'),
                pinAriaLabel: (index, total) => `Dígito ${index} de ${total}`,
              }}
            />
          </div>
        </Case>
      </div>
    </DContextProvider>
  ),
};
