import {
  allowFocusWithin,
  inertPanelsBelowTop,
  releaseInertPanels,
  requestInertBackground,
} from '../inertBackground';

const FIRST = Symbol('first');
const SECOND = Symbol('second');
const SCOPE = 'd-portal';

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
    const [below, top, leaving] = ['a', 'b', 'c'].map(() => document.createElement('div'));

    // A panel on its way out stays mounted for as long as its exit animation
    // runs, and it can sit on either side of the live one.
    inertPanelsBelowTop(SCOPE, [below, top, leaving], top);

    expect(below).toHaveAttribute('inert');
    expect(top).not.toHaveAttribute('inert');
    expect(leaving).toHaveAttribute('inert');
  });

  it('gives the panel underneath back its place when the top one closes', () => {
    const [below, top] = ['a', 'b'].map(() => document.createElement('div'));
    inertPanelsBelowTop(SCOPE, [below, top], top);

    inertPanelsBelowTop(SCOPE, [below], below);

    expect(below).not.toHaveAttribute('inert');
  });

  it('marks nothing when the top panel cannot be identified', () => {
    const [first, second] = ['a', 'b'].map(() => document.createElement('div'));

    inertPanelsBelowTop(SCOPE, [first, second], null);

    // Everything reachable is the harmless end of being wrong; marking the
    // live panel would lock the user out of what they just opened.
    expect(first).not.toHaveAttribute('inert');
    expect(second).not.toHaveAttribute('inert');
  });

  it('leaves the panels of another portal scope alone', () => {
    const [below, top] = ['a', 'b'].map(() => document.createElement('div'));
    inertPanelsBelowTop(SCOPE, [below, top], top);

    // A second provider mounting with nothing open must not hand back the
    // panels of the first one.
    inertPanelsBelowTop('other-scope', [], null);

    expect(below).toHaveAttribute('inert');
  });

  it('gives back its own panels when a provider goes away', () => {
    const [below, top] = ['a', 'b'].map(() => document.createElement('div'));
    inertPanelsBelowTop(SCOPE, [below, top], top);

    releaseInertPanels(SCOPE);

    expect(below).not.toHaveAttribute('inert');
  });
});
