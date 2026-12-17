/**
 * Takes everything behind a modal panel out of the accessibility tree.
 *
 * `aria-modal="true"` on its own is not enough: not every screen reader
 * honours it, and a virtual cursor still reaches the content behind. `inert`
 * does take it out of the tree and out of the focus order, in every browser
 * that supports it.
 *
 * The state lives in the module rather than in a component because several
 * callers — the portal stack and the confirm modal container — share one
 * `document.body`: the background comes back when the last of them closes, not
 * when the first one does.
 */

/**
 * What we marked ourselves. Anything that already carried `inert` never gets
 * in here, so releasing the background leaves it with its own.
 */
const marked = new Set<HTMLElement>();

/** The panels left below the top one. */
const markedPanels = new Set<HTMLElement>();

/** How many panels each caller has open. */
const demands = new Map<symbol, number>();

function totalDemand(): number {
  let total = 0;
  demands.forEach((count) => {
    total += count;
  });
  return total;
}

/**
 * The siblings of the portal node, which is where the page lives. Other portal
 * nodes are skipped: that is where the panels on top are drawn.
 */
function collectBackground(portalNode: Element | null): HTMLElement[] {
  return Array.from(document.body.children).filter((child): child is HTMLElement => (
    child instanceof HTMLElement
    && child !== portalNode
    && !child.classList.contains('d-portal')
    && !child.hasAttribute('inert')
  ));
}

function release(): void {
  marked.forEach((element) => element.removeAttribute('inert'));
  marked.clear();
}

/**
 * The set is built once per opening and not on every call: whatever shows up
 * in the `body` with a panel already open — the menu of a `DDropdown` with
 * `asPortal`, say — comes from inside the panel and has to stay reachable.
 */
function apply(portalNode: Element | null): void {
  if (marked.size === 0) {
    collectBackground(portalNode).forEach((element) => marked.add(element));
  }
  marked.forEach((element) => {
    if (element.isConnected) {
      element.setAttribute('inert', '');
    } else {
      marked.delete(element);
    }
  });
}

/**
 * Declares how many panels a caller has open. With `count` at 0 it stops
 * asking for an inert background, which is released once nobody asks for it.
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
  if (count > 0) {
    demands.set(id, count);
  } else {
    demands.delete(id);
  }

  if (totalDemand() === 0) {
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
 * subtree does nothing and the focus would stay on `<body>`. Nothing leaves
 * the set, so if any panel is still open the next `requestInertBackground`
 * marks it again.
 */
export function allowFocusWithin(element: Element | null): void {
  if (!element) {
    return;
  }
  [marked, markedPanels].forEach((group) => {
    group.forEach((candidate) => {
      if (candidate.contains(element)) {
        candidate.removeAttribute('inert');
      }
    });
  });
}

/**
 * Leaves only the top panel of the stack reachable: the ones below it leave
 * the tree just like the page behind.
 *
 * The top one is pointed at by index rather than taken as the last in the DOM
 * because a panel on its way out stays mounted for as long as its exit
 * animation runs, after the top one and already off the stack. That one is
 * marked too.
 *
 * @param panels - Mounted panels, in DOM order.
 * @param topIndex - Index of the top one; -1 once none is left open.
 */
export function inertPanelsBelowTop(panels: HTMLElement[], topIndex: number): void {
  markedPanels.forEach((panel) => panel.removeAttribute('inert'));
  markedPanels.clear();

  panels.forEach((panel, index) => {
    if (index === topIndex || panel.hasAttribute('inert')) {
      return;
    }
    panel.setAttribute('inert', '');
    markedPanels.add(panel);
  });
}
