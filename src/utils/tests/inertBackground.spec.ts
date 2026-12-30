import {
  allowFocusWithin,
  inertPanelsBelowTop,
  releaseInertPanels,
  requestInertBackground,
} from '../inertBackground';

const FIRST = Symbol('first');
const SECOND = Symbol('second');
const SCOPE = 'd-portal';

/**
 * Panels in the document, which is where the real ones always are: who owns
 * a mark is read from the DOM, so a detached node has no owner to read.
 */
function buildPanels(count: number): HTMLElement[] {
  return Array.from({ length: count }, () => document.body.appendChild(document.createElement('div')));
}

function buildBody() {
  document.body.innerHTML = `
    <div id="page"><button type="button" id="trigger"></button></div>
    <div id="d-portal" class="d-portal"></div>
  `;
  return {
    page: document.getElementById('page') as HTMLElement,
    portal: document.getElementById('d-portal') as HTMLElement,
  };
}

describe('inertBackground', () => {
  afterEach(() => {
    // Leaves the module state clean for the next case.
    requestInertBackground(FIRST, 0, null);
    requestInertBackground(SECOND, 0, null);
    releaseInertPanels(SCOPE);
    releaseInertPanels('other-scope');
    document.body.innerHTML = '';
  });

  it('marks every sibling of the portal node, and not the node itself', () => {
    const { page, portal } = buildBody();

    requestInertBackground(FIRST, 1, portal);

    expect(page).toHaveAttribute('inert');
    expect(portal).not.toHaveAttribute('inert');
  });

  it('releases the background only once every caller has closed', () => {
    const { page, portal } = buildBody();
    requestInertBackground(FIRST, 1, portal);
    requestInertBackground(SECOND, 1, portal);

    requestInertBackground(FIRST, 0, portal);
    expect(page).toHaveAttribute('inert');

    requestInertBackground(SECOND, 0, portal);
    expect(page).not.toHaveAttribute('inert');
  });

  it('leaves an element that was already inert as it found it', () => {
    const { page, portal } = buildBody();
    page.setAttribute('inert', '');

    requestInertBackground(FIRST, 1, portal);
    requestInertBackground(FIRST, 0, portal);

    expect(page).toHaveAttribute('inert');
  });

  it('does not mark what shows up while a panel is already open', () => {
    const { portal } = buildBody();
    requestInertBackground(FIRST, 1, portal);

    // What comes from inside the panel, like the menu of a DDropdown with
    // asPortal, has to stay reachable.
    const menu = document.createElement('div');
    document.body.appendChild(menu);
    requestInertBackground(FIRST, 2, portal);

    expect(menu).not.toHaveAttribute('inert');
  });

  it('lifts the inert of whatever holds the element getting the focus back', () => {
    const { page, portal } = buildBody();
    requestInertBackground(FIRST, 1, portal);

    allowFocusWithin(document.getElementById('trigger'));

    expect(page).not.toHaveAttribute('inert');
  });

  it('marks every panel but the top one, the ones on their way out included', () => {
    const [below, top, leaving] = buildPanels(3);

    // A panel on its way out stays mounted for as long as its exit animation
    // runs, and it can sit on either side of the live one.
    inertPanelsBelowTop(SCOPE, [below, top, leaving], top);

    expect(below).toHaveAttribute('inert');
    expect(top).not.toHaveAttribute('inert');
    expect(leaving).toHaveAttribute('inert');
  });

  it('gives the panel underneath back its place when the top one closes', () => {
    const [below, top] = buildPanels(2);
    inertPanelsBelowTop(SCOPE, [below, top], top);

    inertPanelsBelowTop(SCOPE, [below], below);

    expect(below).not.toHaveAttribute('inert');
  });

  it('marks nothing when the top panel cannot be identified', () => {
    const [first, second] = buildPanels(2);

    inertPanelsBelowTop(SCOPE, [first, second], null);

    // Everything reachable is the harmless end of being wrong; marking the
    // live panel would lock the user out of what they just opened.
    expect(first).not.toHaveAttribute('inert');
    expect(second).not.toHaveAttribute('inert');
  });

  it('leaves the panels of another portal scope alone', () => {
    const [below, top] = buildPanels(2);
    inertPanelsBelowTop(SCOPE, [below, top], top);

    // A second provider mounting with nothing open must not hand back the
    // panels of the first one.
    inertPanelsBelowTop('other-scope', [], null);

    expect(below).toHaveAttribute('inert');
  });

  it('gives back its own panels when a provider goes away', () => {
    const [below, top] = buildPanels(2);
    inertPanelsBelowTop(SCOPE, [below, top], top);

    releaseInertPanels(SCOPE);

    expect(below).not.toHaveAttribute('inert');
  });
  // #1426 — the state lives in the DOM so that separate copies of the library
  // see each other: a `portalName` has a default value and each micro
  // frontend mounts its own provider, often from its own copy.
  describe('with another copy of the library', () => {
    function loadCopy() {
      let copy: typeof import('../inertBackground') | undefined;
      jest.isolateModules(() => {
        /* eslint-disable global-require, @typescript-eslint/no-var-requires */
        /* eslint-disable @typescript-eslint/no-require-imports */
        copy = require('../inertBackground') as typeof import('../inertBackground');
        /* eslint-enable global-require, @typescript-eslint/no-var-requires */
        /* eslint-enable @typescript-eslint/no-require-imports */
      });
      return copy as typeof import('../inertBackground');
    }

    it('keeps the page inert until the last copy closes', () => {
      const { page, portal } = buildBody();
      const copyA = loadCopy();
      const copyB = loadCopy();
      const a = Symbol('a');
      const b = Symbol('b');

      copyA.requestInertBackground(a, 1, portal);
      copyB.requestInertBackground(b, 1, portal);
      expect(page).toHaveAttribute('inert');

      // The copy that closes first used to hand the page back with the panel
      // of the other one still open.
      copyA.requestInertBackground(a, 0, portal);
      expect(page).toHaveAttribute('inert');

      copyB.requestInertBackground(b, 0, portal);
      expect(page).not.toHaveAttribute('inert');
    });

    it('does not mark the page twice over', () => {
      const { page, portal } = buildBody();
      const copyA = loadCopy();
      const copyB = loadCopy();

      copyA.requestInertBackground(Symbol('a'), 1, portal);
      copyB.requestInertBackground(Symbol('b'), 1, portal);

      expect(document.querySelectorAll('[data-d-inert-page]')).toHaveLength(1);
      expect(page).toHaveAttribute('inert');
    });
  });

  describe('floating-ui portals', () => {
    function buildFloating(content: string | null) {
      const node = document.createElement('div');
      node.setAttribute('data-floating-ui-portal', '');
      if (content !== null) {
        node.innerHTML = `<div>${content}</div>`;
      }
      document.body.appendChild(node);
      return node;
    }

    it('leaves an empty one reachable, which is where a panel draws its tooltip', () => {
      const { portal } = buildBody();
      // `DTooltip` mounts its portal into the body even while closed, and the
      // one of an open panel has to keep taking the content it draws later.
      const floating = buildFloating(null);

      requestInertBackground(FIRST, 1, portal);

      expect(floating).not.toHaveAttribute('inert');
    });

    it('takes out one that already holds content, which belongs to the page', () => {
      const { portal } = buildBody();
      const floating = buildFloating('<a href="#go">Link of a page tooltip</a>');

      requestInertBackground(FIRST, 1, portal);

      expect(floating).toHaveAttribute('inert');
    });
  });
});
