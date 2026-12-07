/**
 * El cableado de los tokens del campo: #1276.
 *
 * Dos partes. La primera, que las variables Sass siguen siendo defaults de
 * build. La segunda, que los tokens que caen a otro se resuelven donde se
 * leen y no en `:root`, porque un alias declarado arriba se congela con el
 * valor del raíz y una zona ya no lo mueve.
 *
 * `stories/foundations/DesignTokens.mdx` promete que un bundle propio puede
 * fijar un token con una variable Sass antes de importar Dynamic. Desde #1276
 * el campo lee custom properties (`--bs-input-*`), y `:root` las declara desde
 * un `$input-X-value` aparte. Si ese `-value` ignorase el override, la mitad
 * de las reglas tomaría el literal por la variable Sass (`.form-control`,
 * `.d-select__control`) y la otra mitad el default de la librería por el
 * `var()` (`.input-group`, sus addons, el menú de DSelect): dos mitades del
 * mismo campo pintando distinto.
 *
 * Compilar Dynamic entero cuesta ~2s, así que los overrides van todos en la
 * misma pasada: son variables independientes y no se interfieren.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const SASS_ENTRY = path.join(ROOT, 'node_modules/sass/sass.js');

/** Compila Dynamic entero con un preámbulo de overrides delante. */
function compileWith(overrides: Record<string, string>): string {
  const preamble = Object.entries(overrides)
    .map(([name, value]) => `${name}: ${value};`)
    .join('\n');
  // El harness vive en la raíz del repo: `@import` resuelve relativo al
  // archivo, y los load paths son los de `scripts/build-scss.js`.
  const file = path.join(ROOT, `sass-overrides-${process.pid}-${Object.keys(overrides).length}.tmp.scss`);
  fs.writeFileSync(file, `${preamble}\n@import "src/style/dynamic-ui";\n`, 'utf8');
  try {
    return execFileSync(
      process.execPath,
      [SASS_ENTRY, '--no-source-map', '--load-path=./', '--load-path=src/style/', path.relative(ROOT, file)],
      { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
  } finally {
    fs.rmSync(file, { force: true });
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
      // El override viaja al bloque raíz, que es de donde lo toman las reglas.
      expect(rootValue(css, token)).toBe(value);
      // Y la regla sigue leyendo la custom property: si horneara el literal,
      // `.input-group` y sus addons se quedarían con el default de fábrica.
      expect(rule(css, reader)).toContain(`var(${token})`);
      expect(rule(css, reader)).not.toContain(value);
    });

    it('el borde del campo suelto y el del grupo salen del mismo override', () => {
      // El caso que motiva estos tests: `.form-control` emitía la variable
      // Sass y `.input-group` la custom property, y con un `-value` que
      // ignoraba el override los dos lados dejaban de coincidir.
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

    /*
     * Una zona que mueve sólo `--bs-input-border-radius` tiene que mover los
     * tres controles. Si `:root` declarase los tamaños apuntando al base, el
     * alias se resolvería allí con el radio del raíz y `.form-control-sm`
     * quedaría con una curva distinta de la del `.input-group` que lo rodea.
     */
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

    /*
     * El menú de DSelect tomaba el fondo del campo y dejaba el texto en el del
     * cuerpo: con `--bs-input-bg` oscuro y `--bs-input-color` claro, las
     * opciones sin seleccionar quedaban en texto oscuro sobre fondo oscuro.
     */
    it('el menú de DSelect mueve fondo y texto juntos', () => {
      const menu = rule(css, '.d-select .d-select__menu-list');
      expect(menu).toContain('color: var(--bs-select-menu-color, var(--bs-input-color))');
      expect(menu).toContain('background: var(--bs-select-menu-bg, var(--bs-input-bg))');

      // La casilla de una opción se apoya en el menú, no en el campo.
      expect(rule(css, '.d-select .d-select__check'))
        .toContain('background: var(--bs-select-menu-bg, var(--bs-input-bg))');

      // Y el menú no se queda con el fondo del campo por su cuenta en ningún
      // sitio: sería volver al par partido.
      expect(menu).not.toMatch(/background:\s*var\(--bs-input-bg\)/);
    });

    /*
     * El realce de una opción era un gris claro fijo sin color propio: sobre
     * un menú oscuro dejaba el texto del menú encima, 1.30:1 medido en
     * Chromium. Ahora sale teñido de la propia superficie y lleva su texto.
     */
    it('el realce de una opción se tiñe del menú y trae su propio texto', () => {
      const focused = rule(css, '.d-select .d-select__option--is-focused');
      expect(focused).toContain('color: var(--bs-select-option-focus-color, var(--bs-select-menu-color, var(--bs-input-color)))');
      expect(focused).toContain('color-mix(in srgb, var(--bs-select-menu-bg, var(--bs-input-bg)), var(--bs-select-menu-color, var(--bs-input-color)) 13%)');
      // Nunca el gris fijo de antes, que no sigue a la superficie.
      expect(focused).not.toContain('var(--bs-gray-100)');
    });

    /*
     * La opción seleccionada tiene paleta propia, así que su realce se tiñe de
     * ESA superficie: tomar la del menú le pondría debajo un fondo de la otra
     * familia y el --bs-secondary de encima dejaría de contrastar.
     */
    it('el realce de la seleccionada se queda en su propia paleta', () => {
      const selectedFocused = rule(css, '.d-select .d-select__option--is-selected.d-select__option--is-focused');
      expect(selectedFocused).toContain('color: var(--bs-select-option-selected-color, var(--bs-secondary))');
      expect(selectedFocused).toContain('color-mix(in srgb, var(--bs-select-option-selected-bg, var(--bs-gray-50))');
      // No hereda el realce del menú, que es de la otra familia.
      expect(selectedFocused).not.toContain('--bs-select-menu-bg');
    });
  });
});
