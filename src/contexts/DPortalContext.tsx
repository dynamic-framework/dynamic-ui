/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';

import type {
  PropsWithChildren,
  FC,
} from 'react';

import useDisableBodyScrollEffect from '../hooks/useDisableBodyScrollEffect';
import useInertBackgroundEffect from '../hooks/useInertBackgroundEffect';
import usePortal from '../hooks/usePortal';
import useStackState from '../hooks/useStackState';
import getKeyboardFocusableElements from '../utils/getKeyboardFocusableElements';
import {
  allowFocusWithin,
  createInertPanelsOwner,
  inertPanelsBelowTop,
  releaseInertPanels,
} from '../utils/inertBackground';
import { getPortalStack, subscribePortalStack } from './portal/portalStackRegistry';

type PortalComponent<P = any> = FC<PortalProps<P>>;

type PortalAvailableList<T extends Record<string, unknown>> = {
  [K in keyof T]: PortalComponent<T[K]>;
};

/**
 * Props for the `DPortalContextProvider` (mounted internally by `DContextProvider`).
 * Consumers should configure these props on `DContextProvider` directly — never
 * use `DPortalContextProvider` directly.
 * @template T - Map of portal name → payload shape (e.g. `{ modal: { title: string } }`).
 */
export type PortalContextProps<T extends Record<string, unknown>> = PropsWithChildren<{
  /** DOM element id used as the portal mount point. */
  portalName: string;
  /** Map of portal name to the component that renders it. */
  availablePortals?: PortalAvailableList<T>;
}>;
type PortalStackItem<N extends string = string, P = any> = {
  name: N;
  Component: PortalComponent<P>;
  payload: P;
};
type InternalStackItem<T extends Record<string, unknown>> = {
  [K in keyof T & string]: PortalStackItem<K, T[K]>;
}[keyof T & string];
type OpenPortalFunction<T extends Record<string, unknown>> = <K extends keyof T & string>(
  name: K,
  payload: T[K],
) => void;
type ClosePortalFunction = () => void;

/**
 * Consumer-facing shape of a single entry in the portal stack.
 * Only exposes `name` and `payload` — the internal `Component` field is not part of the public API.
 * @template T - Map of portal name → payload shape.
 */
export type PortalStackEntry<T extends Record<string, unknown>> = {
  [K in keyof T]: {
    /** Portal identifier — matches the key passed to `openPortal`. */
    name: K & string;
    /** Payload forwarded from `openPortal`. */
    payload: T[K];
  };
}[keyof T];

/**
 * Value returned by `useDPortalContext`. Provides methods to open/close portals
 * and inspect the current portal stack.
 * @template T - Map of portal name → payload shape.
 */
export type PortalContextType<T extends Record<string, unknown>> = {
  /** Currently open portals, ordered from oldest (bottom) to newest (top). */
  stack: PortalStackEntry<T>[];
  /**
   * Pushes a named portal onto the stack, rendering its registered component
   * with the given payload.
   * @param name - Key of the portal to open (must be registered in `availablePortals`).
   * @param payload - Data forwarded to the portal component via `PortalProps.payload`.
   *   TypeScript will enforce that `payload` matches the shape declared for `name` in `T`.
   */
  openPortal: OpenPortalFunction<T>;
  /** Pops the topmost portal off the stack, closing it. */
  closePortal: ClosePortalFunction;
};

/**
 * Props interface received by every component registered in `availablePortals`.
 * Use `PortalProps<Payloads['myPortal']>` to type a specific portal component.
 * @template P - The payload shape for this portal.
 */
export type PortalProps<P = unknown> = {
  /** Portal identifier, matches the key used in `openPortal`. */
  name: string;
  /** Data passed via `openPortal`. */
  payload: P;
};

/** Wrapper of the stack inside the portal node, so that it can be located. */
const STACK_CLASS = 'd-portal-stack';

export const DPortalContext = createContext<PortalContextType<any> | undefined>(undefined);

export function DPortalContextProvider<T extends Record<string, unknown>>(
  {
    portalName,
    children,
    availablePortals,
  }: PortalContextProps<T>,
) {
  const { created } = usePortal(portalName);
  const [stack, { push, pop }] = useStackState<InternalStackItem<T>>([]);
  /**
   * Who had the focus when each portal was opened, one entry per stack level.
   *
   * It is a ref and not state because nothing renders from it: it only has to
   * survive between opening and closing. Stacked portals each restore their
   * own trigger, so closing them in order walks the focus back out the same
   * way it came in.
   */
  const triggers = useRef<Array<HTMLElement | null>>([]);
  /**
   * The wrapper this provider draws inside the portal node. The node is
   * shared — two providers can register the same `portalName`, and
   * `usePortal` keeps the one that is already there — so reading the panels
   * from the node would hand this provider the panels of the other one.
   */
  const stackRef = useRef<HTMLDivElement>(null);
  /**
   * Which panel marks belong to this provider. A token and not the
   * `portalName`, which two providers can share, and unique across copies of
   * the library, which do not see each other's counters.
   */
  const inertOwnerRef = useRef<string>('');
  if (!inertOwnerRef.current) {
    inertOwnerRef.current = createInertPanelsOwner();
  }
  useDisableBodyScrollEffect(Boolean(stack.length));
  useInertBackgroundEffect(stack.length, portalName);

  // Only the top panel stays reachable. It is read from the DOM and not from
  // the render because the panels are drawn by the component the consumer
  // registered: there is nowhere here to hang the attribute on them. They are
  // read from this provider's own wrapper, never from a selector built with
  // `portalName`: the name is an id, so one like `portal:billing` is valid
  // and would throw as a selector, and the node it names can hold the panels
  // of another provider. The top one is found by id, which `DModal` and
  // `DOffcanvas` take from `name`; a portal component that does not do the
  // same cannot be identified, and then no panel is marked at all.
  //
  // No dependency list on purpose. The mounted panels change without the stack
  // changing length — replacing a panel within one event, or the animated
  // renderer taking over from the static one and remounting them all — and a
  // stale run here is what leaves the live panel inert.
  useEffect(() => {
    const panels = Array.from(stackRef.current?.children ?? [])
      .filter((child): child is HTMLElement => (
        child instanceof HTMLElement && child.classList.contains('portal')
      ));
    const topName = stack[stack.length - 1]?.name;
    const top = panels.find((panel) => panel.id === topName) ?? null;
    inertPanelsBelowTop(inertOwnerRef.current, panels, top);
  });

  useEffect(() => () => releaseInertPanels(inertOwnerRef.current), []);

  // The animated stack (framer-motion) is registered by the overlay components
  // when they are imported; until then the static renderer is used.
  const PortalStack = useSyncExternalStore(
    subscribePortalStack,
    getPortalStack,
    getPortalStack,
  );
  // Open portals keep rendering even if `availablePortals` is emptied meanwhile:
  // otherwise the entry stays in the stack, invisible, with the body scroll
  // locked and no backdrop or Escape to close it.
  const hasPortals = Object.keys(availablePortals ?? {}).length > 0 || stack.length > 0;

  const openPortal = useCallback(
    // eslint-disable-next-line prefer-arrow-callback
    function openPortalImpl<K extends keyof T & string>(name: K, payload: T[K]) {
      if (!availablePortals) {
        throw new Error(
          'openPortal was called but DContextProvider has no availablePortals configured. '
          + 'Pass an availablePortals map to DContextProvider.',
        );
      }

      const Component = availablePortals[name] as PortalComponent<T[K]>;
      if (!Component) {
        throw new Error(
          `No component registered for portal "${String(name)}". `
          + `Ensure "${String(name)}" has an entry in the availablePortals map on DContextProvider.`,
        );
      }
      // The element that opened the portal, kept so that closing can give the
      // focus back to it. Without this the blur below left the focus on
      // `<body>`, and whoever was navigating with a keyboard or a screen
      // reader came back to the top of the page.
      triggers.current.push(document.activeElement as HTMLElement | null);
      // K is a specific member of keyof T & string so the object satisfies
      // InternalStackItem<T>, but TS can't verify generic-over-union assignability.
      push({ name, Component, payload } as unknown as InternalStackItem<T>);
      (document.activeElement as HTMLElement)?.blur();
    },
    [availablePortals, push],
  ) as PortalContextType<T>['openPortal'];

  const closePortal = useCallback<PortalContextType<T>['closePortal']>(
    () => {
      // pop() is safe on empty stacks, so close remains idempotent. The
      // trigger stack is popped alongside it and stays in step: both are empty
      // at the same time, so an extra close is a no-op here too.
      const trigger = triggers.current.pop();
      pop();
      // Only if it is still in the document: the portal may have been opened
      // from something that is no longer there, and focusing a detached
      // element silently moves the focus to `<body>`.
      if (trigger?.isConnected) {
        // The background is still inert at this point: React has not painted
        // again yet, and focusing inside an inert subtree does nothing.
        allowFocusWithin(trigger);
        trigger.focus();
      }
    },
    [pop],
  );

  const publicStack = useMemo(
    () => stack.map(({ name, payload }) => ({ name, payload })) as PortalStackEntry<T>[],
    [stack],
  );

  const value = useMemo(() => ({
    stack: publicStack,
    openPortal,
    closePortal,
  }), [publicStack, openPortal, closePortal]) as PortalContextType<any>;

  const handleClose = useCallback((target: Element) => {
    if (!(target instanceof HTMLDivElement)) {
      return;
    }
    if (target.classList.contains('portal') && !('bsBackdrop' in target.dataset)) {
      closePortal();
      return;
    }
    if (target.classList.contains('backdrop')) {
      const lastPortal = target.nextElementSibling as HTMLElement;
      if (lastPortal && lastPortal.classList.contains('portal') && !('bsBackdrop' in lastPortal.dataset)) {
        closePortal();
      }
    }
  }, [closePortal]);

  useEffect(() => {
    const keyEvent = (event: KeyboardEvent) => {
      // From this provider's wrapper, for the same two reasons as above: a
      // `portalName` with a `:` is a valid id and an invalid selector, and
      // the node can hold the panels of another provider.
      const lastPortal = stackRef.current?.lastElementChild ?? null;
      if (event.key === 'Escape') {
        if (lastPortal) {
          handleClose(lastPortal as HTMLElement);
          return;
        }
      }
      if (event.key === 'Tab') {
        const focusableElements = getKeyboardFocusableElements(lastPortal as HTMLElement);
        if (focusableElements.length === 0) return;
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };
    if (stack.length !== 0) {
      window.addEventListener('keydown', keyEvent);
    }

    return () => {
      window.removeEventListener('keydown', keyEvent);
    };
  }, [handleClose, stack.length]);

  return (
    <DPortalContext.Provider value={value}>
      {children}
      {created && hasPortals && createPortal(
        // eslint-disable-next-line max-len
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div
          ref={stackRef}
          className={STACK_CLASS}
          onClick={({ target }) => handleClose(target as Element)}
          onKeyDown={() => {}}
        >
          <PortalStack stack={stack} />
        </div>,
        document.getElementById(portalName) as Element,
      )}
    </DPortalContext.Provider>
  );
}

/**
 * Hook to open/close registered portals (modals, offcanvas, etc.).
 *
 * **Prerequisite**: must be called inside a `DContextProvider` configured with
 * `portalName` and `availablePortals`. `DContextProvider` mounts
 * `DPortalContextProvider` internally — consumers never use
 * `DPortalContextProvider` directly.
 *
 * @template T - Map of portal name → payload shape (e.g. `ModalPayloads`).
 *   Typing this generic gives you autocomplete on `openPortal` arguments.
 * @returns `{ openPortal, closePortal, stack }` from the nearest portal context.
 * @throws If called outside of `DContextProvider` / `DPortalContextProvider`.
 *
 * @requires DContextProvider
 *
 * @example
 * ```tsx
 * const { openPortal, closePortal } = useDPortalContext<ModalPayloads>();
 * openPortal('confirm', { message: 'Are you sure?' });
 * ```
 */
export function useDPortalContext<T extends Record<string, unknown>>(): PortalContextType<T> {
  const context = useContext(DPortalContext);

  if (context === undefined) {
    throw new Error('useDPortalContext was used outside of DPortalContextProvider');
  }

  return context as PortalContextType<T>;
}
