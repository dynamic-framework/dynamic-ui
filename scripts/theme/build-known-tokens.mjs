#!/usr/bin/env node
//
// build-known-tokens — vuelca los nombres de custom properties que Dynamic UI
// define en su CSS compilado a known-tokens.json. theme-expand lo usa para
// comprobar que un `var(--bs-…)` de un theme apunta a algo que existe, y
// theme-validate para saber qué tokens define la librería.
//
// Recoge toda custom property declarada, lleve o no el prefijo del sistema.
// Hasta #1430 solo recogía las `--bs-*` y el CSS declaraba una sin prefijo
// (`--font-weight-active-text`, del stepper de escritorio), que quedaba fuera
// del inventario sin que nada lo avisara. Esa se renombró con prefijo; recoger
// todas es lo que mantiene el inventario igual al CSS si vuelve a aparecer una.
//
//   node scripts/theme/build-known-tokens.mjs [dist/css/dynamic-ui.css]
//   node scripts/theme/build-known-tokens.mjs --check [dist/css/dynamic-ui.css]
//
// dist/ es build output y está gitignoreado, así que este script se corre a
// mano después de `npm run build:scss` (o contra el CSS de un tarball
// publicado) y el JSON resultante sí se versiona. `prepack` lo corre antes de
// `npm pack` y `npm publish` para que el JSON empaquetado con los binarios
// coincida con el CSS de esa versión.
//
// Con --check no escribe nada: compara los tokens y la versión del CSS con los
// del JSON versionado y sale con 1 si difieren. `npm version` lo regenera en
// `postversion`. CI lo corre después del build.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const DEFAULT_CSS = 'dist/css/dynamic-ui.css';
const OUT = new URL('./known-tokens.json', import.meta.url);

// Posición de declaración —detrás de `{` o de `;`—, como en
// scripts/check-css-vars.mjs: es la única en la que una custom property puede
// declararse, así que un selector con doble guion
// (`.react-datepicker__header--time--only:hover`) no entra como token.
const DECLARATION = /[{;]\s*(--[\w-]+)\s*:/g;

// Comentario, cadena entre comillas y `url()` sin comillas: tramos donde un
// `--algo:` es texto, no una declaración. Misma lista que la de
// scripts/check-css-vars.mjs, que recorre el mismo CSS buscando nombres mal
// formados; si una se amplía, la otra también.
const NON_CODE = /\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*'|\burl\(\s*[^)"'\s][^)]*\)/gi;

/** Los nombres de custom property que declara un CSS, ordenados y sin repetir. */
function declared(css) {
  // Los tramos que no son código se blanquean antes de buscar: la cabecera de
  // licencia, los comentarios de sección, un `content: "…"` y el interior de
  // una `url()` no declaran nada.
  const code = css.replace(NON_CODE, ' ');
  return [...new Set([...code.matchAll(DECLARATION)].map(([, name]) => name))].sort();
}

function main(argv) {
  const args = argv.slice(2);
  const check = args.includes('--check');
  const source = path.resolve(args.find((arg) => arg !== '--check') ?? DEFAULT_CSS);
  let css;
  try {
    css = fs.readFileSync(source, 'utf8');
  } catch (error) {
    process.stderr.write(`No se pudo leer ${source}: ${error.message}\n`);
    return 2;
  }

  const version = css.match(/dynamic-framework\s+(\d+\.\d+\.\d+[\w.+-]*)/)?.[1] ?? null;
  if (!version) {
    process.stderr.write(`${source} no lleva la cabecera de versión de Dynamic UI.\n`);
    return 2;
  }

  const tokens = declared(css);

  if (check) {
    let versioned;
    let versionedVersion;
    try {
      ({ tokens: versioned = [], dynamicUi: versionedVersion } = JSON.parse(fs.readFileSync(OUT, 'utf8')));
    } catch (error) {
      process.stderr.write(`No se pudo leer known-tokens.json: ${error.message}\n`);
      return 2;
    }
    const inJson = new Set(versioned);
    const inCss = new Set(tokens);
    const added = tokens.filter((token) => !inJson.has(token));
    const removed = versioned.filter((token) => !inCss.has(token));
    const sameVersion = versionedVersion === version;
    if (added.length === 0 && removed.length === 0 && sameVersion) {
      process.stdout.write(`known-tokens.json coincide con el CSS: ${tokens.length} tokens.\n`);
      return 0;
    }
    process.stderr.write(
      `known-tokens.json no coincide con ${path.relative(process.cwd(), source)}.\n`
      + (sameVersion ? '' : `  versión: ${versionedVersion} en el JSON, ${version} en el CSS\n`)
      + added.map((token) => `  + ${token}\n`).join('')
      + removed.map((token) => `  - ${token}\n`).join('')
      + 'Regenéralo con `npm run build:known-tokens` y versiona el resultado.\n',
    );
    return 1;
  }
  // Sin la ruta de entrada: era relativa al directorio desde el que se corriera
  // el script, así que el JSON versionado cambiaba según la máquina y llegó a
  // llevar dentro una ruta temporal. La procedencia que importa es la versión.
  const payload = {
    dynamicUi: version,
    count: tokens.length,
    tokens,
  };
  fs.writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  process.stdout.write(`known-tokens.json: ${tokens.length} tokens de Dynamic UI ${version}.\n`);
  return 0;
}

process.exit(main(process.argv));
