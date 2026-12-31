/**
 * Comprueba en el CSS compilado (dist/css/dynamic-ui.css) dónde queda el menú
 * de `DDropdown` en el eje z (#1468). Necesita `npm run build:scss` antes; en
 * CI lo hace `npm run build`.
 */

import fs from 'node:fs';
import path from 'node:path';

const CSS_PATH = path.resolve(__dirname, '../../dist/css/dynamic-ui.css');

/** Cuerpo de la primera regla cuyo selector es exactamente `selector`. */
function ruleBody(css: string, selector: string): string {
  const start = css.indexOf(`\n${selector} {\n`);
  if (start === -1) {
    throw new Error(`No se encontró la regla ${selector}`);
  }
  const open = css.indexOf('{', start);
  return css.slice(open + 1, css.indexOf('\n}', open));
}

/** Valor de una custom property declarada en esa regla. */
function token(css: string, selector: string, name: string): number {
  const declaration = new RegExp(`${name}:\\s*([^;]+);`).exec(ruleBody(css, selector));
  if (!declaration) {
    throw new Error(`${selector} no declara ${name}`);
  }
  return Number(declaration[1].trim());
}

describe('CSS compilado del menú de DDropdown (#1468)', () => {
  let css: string;

  beforeAll(() => {
    if (!fs.existsSync(CSS_PATH)) {
      throw new Error(`Falta ${CSS_PATH}: ejecuta npm run build:scss`);
    }
    css = fs.readFileSync(CSS_PATH, 'utf8');
  });

  it('declares the z-index of the menu in the stylesheet', () => {
    // Written by hand in the component it always won over the stylesheet, so
    // a menu drawn in the body ended up behind the panel that held it.
    expect(token(css, '.d-dropdown-menu', '--bs-dropdown-zindex')).toBe(1050);
  });

  it('puts the menu of asPortal over every panel', () => {
    const menu = token(css, '.d-dropdown-menu.d-dropdown-menu-portal', '--bs-dropdown-zindex');
    const modal = token(css, '.modal', '--bs-modal-zindex');
    const confirmModal = token(css, '.confirm-modal', '--bs-modal-zindex');
    const offcanvas = token(css, '.offcanvas, .offcanvas-xxl, .offcanvas-xl, .offcanvas-lg, .offcanvas-md, .offcanvas-sm', '--bs-offcanvas-zindex');

    expect(menu).toBeGreaterThan(modal);
    expect(menu).toBeGreaterThan(confirmModal);
    expect(menu).toBeGreaterThan(offcanvas);
  });

  it('keeps the menu under what has to be read over it', () => {
    const menu = token(css, '.d-dropdown-menu.d-dropdown-menu-portal', '--bs-dropdown-zindex');

    // A tooltip of an item of the menu, and a toast raised from it, have to
    // stay readable over the menu.
    expect(menu).toBeLessThan(token(css, '.tooltip', '--bs-tooltip-zindex'));
    expect(menu).toBeLessThan(token(css, '.toast-container', '--bs-toast-zindex'));
  });
});
