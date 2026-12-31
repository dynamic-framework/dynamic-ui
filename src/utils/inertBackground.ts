/**
 * Takes everything behind a modal panel out of the accessibility tree.
 *
 * `aria-modal="true"` on its own is not enough: not every screen reader
 * honours it, and a virtual cursor still reaches the content behind. `inert`
 * does take it out of the tree and out of the focus order, in every browser
 * that supports it.
 *
 * What is marked, and how many callers want it marked, is written in the DOM
 * and not in module variables, for the same reason `usePortal` counts its
 * providers there: a `portalName` has a default value and each micro frontend
 * mounts its own provider, often from its own copy of the library. A module
 * registry would give every copy its own count, so the first copy to close
 * would hand the page back while another copy still has a panel open. The DOM
 * is what every copy shares.
 */

/** Marks a background element that this library took out of the tree. */
const PAGE_ATTRIBUTE = 'data-d-inert-page';

/** Marks a stacked panel, with the token of the provider that marked it. */
const PANEL_ATTRIBUTE = 'data-d-inert-panel';

/** How many callers, across every copy of the library, want an inert page. */
const DEMANDS_ATTRIBUTE = 'data-d-inert-demands';

/**
 * Which of this copy's callers are counted in the DOM. A caller only ever
 * lives in one copy, so this part needs no sharing: what has to be shared is
 * the total, and that is the attribute above.
 */
const counted = new Set<symbol>();

function readDemands(): number {
  const demands = Number(document.body.getAttribute(DEMANDS_ATTRIBUTE));
  return Number.isFinite(demands) && demands > 0 ? demands : 0;
}

function writeDemands(value: number): void {
  if (value > 0) {
    document.body.setAttribute(DEMANDS_ATTRIBUTE, String(value));
    return;
  }
  document.body.removeAttribute(DEMANDS_ATTRIBUTE);
}

function markedPage(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(`[${PAGE_ATTRIBUTE}]`));
}

function markedPanels(owner: string): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(`[${PANEL_ATTRIBUTE}="${owner}"]`),
  );
}

/**
 * The siblings of the portal node, which is where the page lives. Other portal
 * nodes are skipped: that is where the panels on top are drawn.
 *
 * An empty floating-ui portal is skipped too. `DTooltip` mounts its
 * `FloatingPortal` into the body even while closed, and a panel holding one
 * puts that empty node in the body before this runs: taken for background, the
 * tooltip of an open panel would be drawn and yet be out of the tree, with its
 * trigger left without a description and anything focusable in it out of
 * reach. One that already holds content when the panel opens is content of the
 * page, and goes out of the tree with the rest of it.
 */
function collectBackground(
  portalNode: Element | null,
  root: Element = document.body,
): HTMLElement[] {
  function collect(parent: Element): HTMLElement[] {
    return Array.from(parent.children).flatMap((child) => {
      if (
        !(child instanceof HTMLElement)
        || child === portalNode
        || child.classList.contains('d-portal')
        || (child.hasAttribute('data-floating-ui-portal') && child.childElementCount === 0)
        || child.hasAttribute('inert')
      ) {
        return [];
      }
      if ((portalNode && child.contains(portalNode)) || child.querySelector('.d-portal')) {
        return collect(child);
      }
      return [child];
    });
  }

  return collect(root);
}

function claim(element: HTMLElement): void {
  element.setAttribute('inert', '');
  element.setAttribute(PAGE_ATTRIBUTE, '');
}

function unclaim(element: HTMLElement): void {
  element.removeAttribute('inert');
  element.removeAttribute(PAGE_ATTRIBUTE);
}

function release(): void {
  markedPage().forEach(unclaim);
}

/**
 * The set is built once per opening and not on every call: whatever shows up
 * in the `body` with a panel already open — the menu of a `DDropdown` with
 * `asPortal`, say — comes from inside the panel and has to stay reachable.
 */
function apply(portalNode: Element | null): void {
  const current = markedPage();
  if (current.length === 0) {
    collectBackground(portalNode).forEach(claim);
    return;
  }
  // Marked again and not taken for granted: `allowFocusWithin` lifts the
  // attribute to hand the focus back without giving up the claim.
  current.forEach((element) => {
    if (!portalNode || !element.contains(portalNode)) {
      element.setAttribute('inert', '');
      return;
    }
    // A provider mounted after the page was marked can bring a node that was
    // already in it: only what is beside that node stays marked.
    unclaim(element);
    if (element !== portalNode) {
      collectBackground(portalNode, element).forEach(claim);
    }
  });
}

/**
 * Declares how many panels a caller has open. With `count` at 0 it stops
 * asking for an inert background, which is released once nobody asks for it —
 * nobody across every copy of the library, not just this one.
 *
 * @param id - Identifies the caller across calls.
 * @param count - Panels it has open right now.
 * @param portalNode - The portal node, the one sibling that is never marked.
 */
export function requestInertBackground(
  id: symbol,
  count: number,
  portalNode: Element | null,
): void {
  const wants = count > 0;
  if (wants !== counted.has(id)) {
    if (wants) {
      counted.add(id);
      writeDemands(readDemands() + 1);
    } else {
      counted.delete(id);
      writeDemands(readDemands() - 1);
    }
  }

  if (readDemands() === 0) {
    release();
    return;
  }
  apply(portalNode);
}

/**
 * Lifts the `inert` of whatever contains `element`, to give it the focus back.
 *
 * It is needed because closing focuses the trigger within the same event,
 * before React gets to release the background: focusing inside an inert
 * subtree does nothing and the focus would stay on `<body>`. The claim stays,
 * so if any panel is still open the next `requestInertBackground` marks it
 * again.
 */
export function allowFocusWithin(element: Element | null): void {
  if (!element) {
    return;
  }
  const claimed = [
    ...markedPage(),
    ...Array.from(document.querySelectorAll<HTMLElement>(`[${PANEL_ATTRIBUTE}]`)),
  ];
  claimed.forEach((candidate) => {
    if (candidate.contains(element)) {
      candidate.removeAttribute('inert');
    }
  });
}

/**
 * Leaves only the top panel of the stack reachable: the ones below it leave
 * the tree just like the page behind.
 *
 * The top one is passed as an element and not as an index: a panel on its way
 * out stays mounted for as long as its exit animation runs, and where it sits
 * among the mounted ones depends on how it was closed. Replacing a panel —
 * closing one and opening another in the same event — leaves the one on its
 * way out *before* the live one, so counting positions would mark the live
 * panel instead.
 *
 * @param owner - Token of the provider, so each one only touches its own
 *   marks. Two providers can share a `portalName`, and with it the portal
 *   node, so the name does not tell them apart.
 * @param panels - Mounted panels of that provider.
 * @param top - The live panel on top, or null when none can be identified.
 */
export function inertPanelsBelowTop(
  owner: string,
  panels: HTMLElement[],
  top: HTMLElement | null,
): void {
  const previous = markedPanels(owner);
  const next = new Set<HTMLElement>();

  // Without a top there is nothing to keep reachable, so nothing is marked:
  // leaving every panel reachable is the harmless end of being wrong, while
  // marking the live one locks the user out of the panel they just opened.
  if (top) {
    panels.forEach((panel) => {
      if (panel === top) {
        return;
      }
      // Marked again and not taken for granted: `allowFocusWithin` lifts the
      // attribute to hand the focus back without giving up the claim, so a
      // panel already claimed may well have lost it.
      if (panel.hasAttribute(PANEL_ATTRIBUTE)) {
        panel.setAttribute('inert', '');
        next.add(panel);
        return;
      }
      // Anything already inert on its own keeps its own state.
      if (panel.hasAttribute('inert')) {
        return;
      }
      panel.setAttribute('inert', '');
      panel.setAttribute(PANEL_ATTRIBUTE, owner);
      next.add(panel);
    });
  }

  previous.forEach((panel) => {
    if (!next.has(panel)) {
      panel.removeAttribute('inert');
      panel.removeAttribute(PANEL_ATTRIBUTE);
    }
  });
}

/** Gives back every panel of a provider, for one that goes away. */
export function releaseInertPanels(owner: string): void {
  markedPanels(owner).forEach((panel) => {
    panel.removeAttribute('inert');
    panel.removeAttribute(PANEL_ATTRIBUTE);
  });
}

/** Token for a provider, unique across copies of the library. */
export function createInertPanelsOwner(): string {
  return `d-inert-${Math.random().toString(36).slice(2)}`;
}
