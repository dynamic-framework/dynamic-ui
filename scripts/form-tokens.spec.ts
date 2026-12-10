/**
 * El cableado de los tokens del campo (#1276): que una variable Sass siga
 * siendo default de build, y que los tokens que caen a otro se resuelvan donde
 * se leen y no en `:root`, que es donde un alias se congela con el valor del
 * raíz. Los overrides van en una sola compilada: no se interfieren.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const SASS_ENTRY = path.join(ROOT, 'node_modules/sass/sass.js');

/** Compila Dynamic entero con un preámbulo de overrides delante. */
function compileWith(overrides: Record<string, string>): string {
  const preamble = Object.entries(overrides)
    .map(([name, value]) => `${name}: ${value};`)
    .join('\n');
  // El harness vive fuera del repo para no dejar rastro en el working tree:
  // `@import "src/style/dynamic-ui"` no resuelve relativo al archivo, sino por
  // el load path de la raíz, y a su lado van los de `scripts/build-scss.js`.
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dynamic-ui-form-tokens-')), 'overrides.scss');
  fs.writeFileSync(file, `${preamble}\n@import "src/style/dynamic-ui";\n`, 'utf8');
  try {
    return execFileSync(
      process.execPath,
      [
        SASS_ENTRY,
        '--no-source-map',
        `--load-path=${ROOT}`,
        `--load-path=${path.join(ROOT, 'src/style')}`,
        file,
      ],
      { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
  } finally {
    fs.rmSync(path.dirname(file), { force: true, recursive: true });
  }
}

/** El valor que el bloque raíz declara para una custom property. */
function rootValue(css: string, name: string): string | undefined {
  const root = css.slice(0, css.indexOf('\n}'));
  return new RegExp(`^\\s*${name}:\\s*([^;]+);`, 'm').exec(root)?.[1];
}

/**
 * Los cuerpos de todas las reglas con ese selector exacto, juntos. Un selector
 * puede repetirse —Bootstrap pone la maquetación de `.input-group` y Dynamic
 * su borde más abajo—, y lo que se comprueba vale para todas.
 */
function rule(css: string, selector: string): string {
  const needle = `\n${selector} {`;
  const bodies: string[] = [];
  for (let i = css.indexOf(needle); i !== -1; i = css.indexOf(needle, i + 1)) {
    bodies.push(css.slice(i, css.indexOf('\n}', i)));
  }
  expect(bodies.length).toBeGreaterThan(0);
  return bodies.join('\n');
}

// Cada override, la custom property que tiene que recoger y una regla que la
// lee. Los valores son únicos para que `not.toContain` no choque con otra
// declaración de la misma regla.
const CASES = [
  { sassVar: '$input-bg', token: '--bs-input-bg', value: 'rgb(1, 2, 3)', reader: '.form-control' },
  { sassVar: '$input-color', token: '--bs-input-color', value: 'rgb(4, 5, 6)', reader: '.form-control' },
  { sassVar: '$input-border-color', token: '--bs-input-border-color', value: 'rgb(7, 8, 9)', reader: '.form-control' },
  { sassVar: '$input-border-radius', token: '--bs-input-border-radius', value: '11px', reader: '.form-control' },
  { sassVar: '$input-placeholder-color', token: '--bs-input-placeholder-color', value: 'rgb(10, 11, 12)', reader: '.form-control::placeholder' },
  { sassVar: '$input-focus-border-color', token: '--bs-input-focus-border-color', value: 'rgb(13, 14, 15)', reader: '.form-control:focus' },
  { sassVar: '$input-disabled-bg', token: '--bs-input-disabled-bg', value: 'rgb(16, 17, 18)', reader: '.form-control:disabled' },
  { sassVar: '$input-disabled-color', token: '--bs-input-disabled-color', value: 'rgb(19, 20, 21)', reader: '.form-control:disabled' },
  { sassVar: '$input-disabled-border-color', token: '--bs-input-disabled-border-color', value: 'rgb(22, 23, 24)', reader: '.form-control:disabled' },
  { sassVar: '$form-text-color', token: '--bs-form-text-color', value: 'rgb(25, 26, 27)', reader: '.form-text' },
  { sassVar: '$form-text-font-size', token: '--bs-form-text-font-size', value: '0.8125rem', reader: '.form-text' },
];

const OVERRIDES = Object.fromEntries(CASES.map(({ sassVar, value }) => [sassVar, value]));

/** Las declaraciones de una regla, sea cual sea su selector, que citan un token. */
function declarationsReading(css: string, token: string): string[] {
  return (css.match(new RegExp(`^\\s*[a-z-]+:[^;]*var\\(${token}[^;]*;`, 'gm')) ?? [])
    .map((line) => line.trim());
}

describe('un override Sass sigue fijando el token del campo (#1276)', () => {
  const describeIfSass = fs.existsSync(SASS_ENTRY) ? describe : describe.skip;

  describeIfSass('con los overrides puestos', () => {
    let css = '';

    beforeAll(() => {
      css = compileWith(OVERRIDES);
    }, 120_000);

    it.each(CASES)('$sassVar llega a $token y $reader lo lee por var()', ({ token, value, reader }) => {
      expect(rootValue(css, token)).toBe(value);
      // Si la regla horneara el literal, `.input-group` y sus addons se
      // quedarían con el default de fábrica.
      expect(rule(css, reader)).toContain(`var(${token})`);
      expect(rule(css, reader)).not.toContain(value);
    });

    it('el borde del campo suelto y el del grupo salen del mismo override', () => {
      expect(rule(css, '.form-control')).toContain('solid var(--bs-input-border-color)');
      expect(rule(css, '.input-group')).toContain('solid var(--bs-input-border-color)');
    });

    it('el control de DSelect también lo toma', () => {
      const control = rule(css, '.d-select .d-select__control');
      expect(control).toContain('background-color: var(--bs-input-bg)');
      expect(control).toContain('color: var(--bs-input-color)');
    });
  });

  describeIfSass('sin ningún override', () => {
    let css = '';

    beforeAll(() => {
      css = compileWith({});
    }, 120_000);

    it('el raíz conserva los tokens globales de la librería', () => {
      expect(rootValue(css, '--bs-input-bg')).toBe('var(--bs-white)');
      expect(rootValue(css, '--bs-input-color')).toBe('var(--bs-body-color)');
      expect(rootValue(css, '--bs-input-border-color')).toBe('var(--bs-border-color)');
      expect(rootValue(css, '--bs-input-disabled-bg')).toBe('var(--bs-gray-100)');
      expect(rootValue(css, '--bs-form-text-color')).toBe('var(--bs-gray-500)');
    });

    // Una zona que mueve sólo `--bs-input-border-radius` tiene que mover los
    // tres controles: aliados en `:root` el sm quedaría con otra curva.
    it('los radios de tamaño caen al base donde se leen, no en el raíz', () => {
      expect(rootValue(css, '--bs-input-border-radius')).toBe('var(--bs-border-radius-sm)');
      expect(rootValue(css, '--bs-input-border-radius-sm')).toBeUndefined();
      expect(rootValue(css, '--bs-input-border-radius-lg')).toBeUndefined();

      for (const token of ['--bs-input-border-radius-sm', '--bs-input-border-radius-lg']) {
        const reads = declarationsReading(css, token);
        expect(reads.length).toBeGreaterThan(0);
        for (const declaration of reads) {
          expect(declaration).toContain(`var(${token}, var(--bs-input-border-radius))`);
        }
      }
    });

    // El menú tomaba el fondo del campo y el texto del cuerpo: con el campo
    // oscuro, las opciones quedaban en texto oscuro sobre fondo oscuro.
    it('el menú de DSelect mueve fondo y texto juntos', () => {
      const menu = rule(css, '.d-select .d-select__menu-list');
      expect(menu).toContain('color: var(--bs-select-menu-color, var(--bs-input-color))');
      expect(menu).toContain('background: var(--bs-select-menu-bg, var(--bs-input-bg))');

      // La casilla de una opción se apoya en el menú, no en el campo.
      expect(rule(css, '.d-select .d-select__check'))
        .toContain('background: var(--bs-select-menu-bg, var(--bs-input-bg))');

      // Y en ningún sitio se queda con el fondo del campo por su cuenta.
      expect(menu).not.toMatch(/background:\s*var\(--bs-input-bg\)/);
    });

    // El realce era un gris claro fijo sin color propio: sobre un menú oscuro
    // dejaba el texto del menú encima, 1.30:1 medido en Chromium.
    it('el realce de una opción se tiñe del menú y trae su propio texto', () => {
      const focused = rule(css, '.d-select .d-select__option--is-focused');
      expect(focused).toContain('color: var(--bs-select-option-focus-color, var(--bs-select-menu-color, var(--bs-input-color)))');
      expect(focused).toContain('color-mix(in srgb, var(--bs-select-menu-bg, var(--bs-input-bg)), var(--bs-select-menu-color, var(--bs-input-color)) 13%)');
      // Nunca el gris fijo de antes, que no sigue a la superficie.
      expect(focused).not.toContain('var(--bs-gray-100)');
    });

    // La seleccionada tiene paleta propia, así que su realce se tiñe de ESA
    // superficie: la del menú le pondría debajo un fondo de la otra familia.
    it('el realce de la seleccionada se queda en su propia paleta', () => {
      const selectedFocused = rule(css, '.d-select .d-select__option--is-selected.d-select__option--is-focused');
      expect(selectedFocused).toContain('color: var(--bs-select-option-selected-color, var(--bs-secondary))');
      expect(selectedFocused).toContain('color-mix(in srgb, var(--bs-select-option-selected-bg, var(--bs-gray-50))');
      // No hereda el realce del menú, que es de la otra familia.
      expect(selectedFocused).not.toContain('--bs-select-menu-bg');
    });
  });
});
