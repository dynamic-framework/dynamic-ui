import {
  allowFocusWithin,
  inertPanelsBelowTop,
  requestInertBackground,
} from '../inertBackground';

const FIRST = Symbol('first');
const SECOND = Symbol('second');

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
    inertPanelsBelowTop([], -1);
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

    // A panel on its way out stays mounted behind the top one for as long as
    // its exit animation runs.
    inertPanelsBelowTop([below, top, leaving], 1);

    expect(below).toHaveAttribute('inert');
    expect(top).not.toHaveAttribute('inert');
    expect(leaving).toHaveAttribute('inert');
  });

  it('gives the panel underneath back its place when the top one closes', () => {
    const [below, top] = ['a', 'b'].map(() => document.createElement('div'));
    inertPanelsBelowTop([below, top], 1);

    inertPanelsBelowTop([below], 0);

    expect(below).not.toHaveAttribute('inert');
  });
});
