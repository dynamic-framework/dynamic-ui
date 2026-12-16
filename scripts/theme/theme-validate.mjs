#!/usr/bin/env node
//
// theme-validate — valida un theme.css de Dynamic UI contra las reglas
// que el CSS compilado impone y que ningún linter del repo comprueba.
//
//   node scripts/theme/theme-validate.mjs <theme.css> [--min-contrast 4.5] [--strict]
//
// Sale con 1 si hay errores. Cada mensaje enseña la regla, no sólo el síntoma.

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

import {
  AA_NORMAL_TEXT,
  BAKED_PAIRS,
  FONT_SIZE_STEPS,
  GRAY_STEPS,
  RAMPED_ROLES,
  RAMP_STEPS,
  ROLES,
  bakedRolePairs,
  buildContexts,
  cascadeSet,
  contrast,
  holdsBareTriplet,
  inheritsParent,
  isRootPrelude,
  libraryWrapper,
  luminance,
  normalizeSelector,
  parseTriplet,
  resolve,
  splitCompounds,
  splitSelectorList,
  splitZone,
  varRefs,
  zoneSelector,
  zonesFromPrelude,
} from './theme-tokens.mjs';

// Contraste máximo entre dos superficies para tratarlas como la misma: un
// blanco roto contra el blanco da ~1.05, una zona oscura contra él pasa de 10.
const SAME_SURFACE_MAX = 1.5;

// -- Lectura del CSS --------------------------------------------------------

/**
 * Lector mínimo: sólo necesita ver declaraciones de custom properties, en qué
 * bloque caen y en qué `@media`. Devuelve las declaraciones del bloque raíz
 * (`root`), las del breakpoint 1200px (`wide`) y la lista de bloques con su
 * selector (`blocks`), con el número de línea de cada declaración.
 *
 * Separar por bloque es lo que permite que un theme con componentes y zonas se
 * valide: sin eso, `[data-bs-theme="oscura"] { --bs-body-bg-rgb: … }` pisaría
 * en el análisis al valor del bloque raíz y las reglas medirían una mezcla de
 * los dos que no existe en ningún contexto real.
 */
export function readCss(css) {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
  const root = new Map();
  const wide = new Map();
  const blocks = [];
  const stack = [];
  const blockStack = [];
  let buffer = '';
  let line = 1;

  const inWideMedia = () => stack.some(
    (prelude) => /^@media\b/.test(prelude) && /min-width\s*:\s*1200px/.test(prelude),
  );
  const inAnyMedia = () => stack.some((prelude) => /^@media\b/.test(prelude));
  const currentBlock = () => [...blockStack].reverse().find(Boolean) ?? null;

  const commit = (text, endLine) => {
    const match = text.match(/^\s*(--[\w-]+)\s*:\s*([\s\S]+?)\s*$/);
    if (!match || stack.length === 0) return;
    // `!important` no es parte del valor: cambia quién gana en la cascada.
    const important = /\s*!\s*important$/i.test(match[2]);
    const value = important ? match[2].replace(/\s*!\s*important$/i, '') : match[2];
    const entry = { value, line: endLine, ...(important && { important }) };

    const block = currentBlock();
    if (inAnyMedia()) {
      if (block) cascadeSet(block.mediaDecls, match[1], entry); // Solo para R1d.
      if (inWideMedia()) cascadeSet(wide, match[1], entry);
      return;
    }

    if (block) cascadeSet(block.decls, match[1], entry);
    if (block && block.isRoot) cascadeSet(root, match[1], entry);
  };

  for (let i = 0; i < stripped.length; i += 1) {
    const char = stripped[i];
    if (char === '\n') line += 1;
    if (char === '{') {
      const prelude = buffer.trim();
      stack.push(prelude);
      if (prelude.startsWith('@')) {
        blockStack.push(null);
      } else {
        const block = {
          prelude,
          isRoot: isRootPrelude(prelude),
          zones: zonesFromPrelude(prelude),
          decls: new Map(),
          mediaDecls: new Map(),
          line,
        };
        blocks.push(block);
        blockStack.push(block);
      }
      buffer = '';
    } else if (char === '}') {
      commit(buffer, line);
      buffer = '';
      stack.pop();
      blockStack.pop();
    } else if (char === ';') {
      commit(buffer, line);
      buffer = '';
    } else {
      buffer += char;
    }
  }

  return {
    root, wide, blocks, usesWhere: /:where\s*\(/.test(stripped),
  };
}

// -- Resolución de tripletes ------------------------------------------------

// `resolve` vive en theme-tokens.mjs junto con los valores por defecto y los
// contextos por zona; se reexporta para quien lo importaba desde aquí.
export { resolve };

// -- Reglas -----------------------------------------------------------------

/**
 * Lo que puede valer una variable `-rgb`: tres canales de 0 a 255, una
 * referencia a otra variable que también sea `-rgb`, o `inherit`, `unset` o
 * `revert`, que la dejan con el valor del padre.
 *
 * Un `var(--bs-primary)` no sirve aunque exista: el wrapper vale `rgb(...)`,
 * y dentro de `rgb(var(--bs-primary))` queda `rgb(rgb(...))`, que no computa.
 * Los canales se acotan porque `999, 0, 0` tampoco lo consume nadie.
 */
const isTripletOrRgbVar = (value) => {
  const raw = String(value).trim();
  // Volver al valor heredado es válido: la variable vale lo que en el padre.
  if (inheritsParent(raw)) return true;
  const ref = raw.match(/^var\(\s*(--[\w-]+)\s*(?:,[\s\S]*)?\)$/);
  if (ref) return ref[1].endsWith('-rgb');
  const channels = raw.match(/^(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})$/);
  return Boolean(channels) && channels.slice(1).every((c) => Number(c) <= 255);
};

/** Nombres de wrapper de color que un theme nunca debe declarar. */
function wrapperName(name) {
  const stepGroup = [...RAMP_STEPS, 500, ...GRAY_STEPS].join('|');
  const rolesGroup = ROLES.join('|');
  const patterns = [
    new RegExp(`^--bs-(${rolesGroup})$`),
    new RegExp(`^--bs-(${rolesGroup})-(${stepGroup})$`),
    new RegExp('^--bs-gray$'),
    new RegExp(`^--bs-gray-(${stepGroup})$`),
    new RegExp('^--bs-(white|black)$'),
    new RegExp('^--bs-body-(bg|color)$'),
  ];
  return patterns.some((re) => re.test(name));
}

/** Roles y familias que el theme toca, deducidos de las variables presentes. */
function touched(decls) {
  const roles = new Set();
  let gray = false;
  for (const name of decls.keys()) {
    for (const role of ROLES) {
      if (name === `--bs-${role}-rgb` || new RegExp(`^--bs-${role}-\\d+-rgb$`).test(name)) {
        roles.add(role);
      }
    }
    if (name === '--bs-gray-rgb' || /^--bs-gray-\d+-rgb$/.test(name)) gray = true;
  }
  return { roles: [...roles], gray };
}

/**
 * Corre todas las reglas sobre un CSS ya leído.
 * Devuelve `{ errors, warnings, notes }`; cada entrada es `{ rule, line, message }`.
 * Las notas no son hallazgos: dejan constancia de lo que la medición dio por
 * supuesto, como un color escrito literal en vez de referenciar un token.
 */
export function validate(css, { minContrast = AA_NORMAL_TEXT } = {}) {
  const {
    root, wide, blocks, usesWhere,
  } = readCss(css);
  const errors = [];
  const warnings = [];
  const notes = [];
  const fail = (rule, message, line = null) => errors.push({ rule, message, line });
  const warn = (rule, message, line = null) => warnings.push({ rule, message, line });
  const note = (rule, message, line = null) => notes.push({ rule, message, line });

  // Una hoja de sólo zonas es legítima: quien mantiene un theme puede añadir
  // una zona en un archivo aparte sin repetir el bloque raíz. Se mide contra
  // los valores por defecto de la librería, igual que una zona de un theme
  // completo que no redefine esas variables en `:root`: `resolve` cae a
  // `libraryRootValue` cuando el raíz no la declara. Por eso la condición mira
  // todos los bloques y no sólo el raíz.
  const declaresBs = (decls) => [...decls.keys()].some((name) => name.startsWith('--bs-'));
  if (!declaresBs(wide) && !blocks.some((block) => declaresBs(block.decls))) {
    fail('vacio', 'El archivo no declara ninguna custom property --bs-*.');
    return { errors, warnings, notes };
  }

  // Contextos en los que se mide el theme: el bloque raíz y cada zona, con
  // todas sus reglas fundidas (buildContexts). Las reglas de formato y las de
  // contraste leen de aquí.
  const contexts = buildContexts(blocks, root);
  const zoneContexts = contexts.filter((ctx) => ctx.zone);
  const inContext = (ctx) => (ctx.zone ? ` dentro de [data-bs-theme="${ctx.zone}"]` : '');

  /** Cada alternativa del selector de un bloque, con su propio prefijo de zona. */
  const alternatives = (block) => splitSelectorList(block.prelude)
    .map((alt) => splitZone(alt))
    .filter((alt) => alt.bare);

  // R1 — formato de triplete, en el raíz y en cada zona. Una variable -rgb que
  // la zona declara mal deja de pintarse en todo lo que la consume dentro de
  // ella; lo que la zona no declara ya se revisó en el raíz. Una zona repartida
  // en varias reglas se revisa una sola vez por variable, con el valor que gana.
  for (const ctx of contexts) {
    for (const [name, { value, line }] of ctx.own) {
      if (!name.endsWith('-rgb')) continue;
      if (isTripletOrRgbVar(value)) continue;
      fail(
        'triplete',
        `${name}${inContext(ctx)}: "${value}" no es un triplete. Los colores de Dynamic viajan como `
        + '"R, G, B" sobre la variable -rgb (o como var(--bs-…-rgb)); ni hex, ni rgb(), '
        + 'ni hsl(), porque la librería los consume dentro de rgb()/RGBA().',
        line,
      );
    }
  }

  // R1d — una variable sin -rgb se consume como color: un triplete ahí no se
  // pinta. En el raíz, R2 y R4 ya cubren el wrapper y --bs-border-color.
  const unwrapped = new Set();
  const isUnwrapped = (name, value) => name.startsWith('--bs-') && !name.endsWith('-rgb')
    && holdsBareTriplet(value);
  for (const block of blocks) {
    const where = block.isRoot ? '' : ` en "${block.prelude.replace(/\s+/g, ' ')}"`;
    const failUnwrapped = (name, value, line) => fail(
      'triplete-sin-envolver',
      `${name}${where}: "${value}" deja un triplete en una variable de color. Las variables `
      + 'que no terminan en -rgb se consumen como color completo, así que aquí el navegador '
      + 'recibe "R, G, B", descarta la propiedad y el elemento hereda el color del padre. '
      + 'Envuelve el triplete: rgb(var(--bs-…-rgb)), o apunta al wrapper var(--bs-…).',
      line,
    );
    for (const [name, { value, line }] of block.decls) {
      if (!isUnwrapped(name, value)) continue;
      unwrapped.add(name);
      if (block.isRoot && wrapperName(name)) continue;
      if (block.isRoot && name === '--bs-border-color' && parseTriplet(value)) continue;
      failUnwrapped(name, value, line);
    }
    // R2 y R4 no miran @media: aquí no hay excepciones.
    for (const [name, { value, line }] of block.mediaDecls) {
      if (isUnwrapped(name, value)) failUnwrapped(name, value, line);
    }
  }

  /**
   * ¿Ya explicó R1 por qué no se puede medir este par? Es así cuando lo que
   * falla es una variable -rgb mal escrita en el raíz o en la zona: avisar
   * además de que el contraste es irresoluble repetiría el síntoma sin la causa.
   * Una declarada en el bloque de un componente no la revisa R1, y se avisa.
   */
  const explainedByR1 = (ctx, element, ...sides) => sides.some((side) => {
    if (side.unwrapped) return unwrapped.has(side.unwrapped); // R1d
    const name = side.invalidFormat;
    if (!name || element?.has(name)) return false;
    // La declaración que ve el contexto: la de la zona o, si no la tiene, la
    // del raíz. Sólo cuenta si R1 la rechazó; un valor con formato válido que
    // falla al resolverse (un respaldo que no es triplete) se sigue avisando.
    const decl = ctx.own.get(name) ?? root.get(name);
    return Boolean(decl) && !isTripletOrRgbVar(decl.value);
  });

  // R1b — una declaración que se referencia a sí misma. `--x: var(--x)` es un
  // ciclo: el navegador descarta la variable y todo lo que la lea cae a su
  // valor inicial, sin ningún error visible. Se comprueba en el raíz y en cada
  // zona; es formato, no depende de cómo se resuelva el resto del theme. Una
  // regla que agrupa varias zonas se reporta en cada una, igual que si
  // estuvieran escritas por separado.
  for (const block of blocks) {
    const scopes = block.zones.map((zone) => ` dentro de [data-bs-theme="${zone}"]`);
    if (block.isRoot) scopes.unshift('');
    for (const where of scopes) {
      for (const [name, { value, line }] of block.decls) {
        if (!varRefs(value).includes(name)) continue;
        fail(
          'ciclo',
          `${name}${where}: "${value}" se referencia a sí misma. Una custom property que se usa `
          + 'en su propio valor forma un ciclo y el navegador la descarta: lo que la lee cae a su '
          + 'valor inicial.',
          line,
        );
      }
    }
  }

  // R1c — el wrapper de cada triplete que redefine una zona. La librería
  // declara `--bs-X: rgb(var(--bs-X-rgb))` en `:root`, donde se calcula con el
  // triplete del raíz y se hereda ya resuelto: dentro de la zona, lo que lee
  // `var(--bs-X)` no ve el triplete nuevo. Se revisa cada zona con todas sus
  // reglas fundidas y cada componente dentro de una zona, alternativa por
  // alternativa del selector. El componente necesita el wrapper sobre sí
  // mismo: cuenta el de cualquier regla con su selector, dentro de la zona o
  // global, pero no el que hereda de la zona, que se calcula con el triplete
  // de la zona. Un triplete con formato inválido
  // en la zona ya lo rechaza R1, y uno que vuelve al valor del padre
  // (`inherit`, `unset`…) no cambia nada que el wrapper tenga que seguir.
  const checkWrappers = (decls, where, { skipInvalid, declared = decls }) => {
    for (const [name, { value, line }] of decls) {
      if (!name.endsWith('-rgb')) continue;
      const wrapper = name.slice(0, -'-rgb'.length);
      const expected = libraryWrapper(wrapper);
      if (!expected || declared.has(wrapper)) continue;
      if (inheritsParent(value)) continue;
      if (skipInvalid && !isTripletOrRgbVar(value)) continue;
      warn(
        'wrapper-faltante-zona',
        `${name}${where}: se redefine sin ${wrapper}. La librería declara ${wrapper}: ${expected} `
        + 'en :root, donde se calcula con el triplete del raíz y se hereda ya resuelto, así que '
        + `los componentes que leen var(${wrapper}) conservan aquí el valor del raíz. Declara el `
        + 'wrapper junto al triplete, con ese mismo valor (theme-expand lo emite por ti).',
        line,
      );
    }
  };
  for (const ctx of zoneContexts) checkWrappers(ctx.own, inContext(ctx), { skipInvalid: true });
  const zoneComponents = new Map();
  const globalNames = new Map();
  // Un bloque raíz con más alternativas (`:root, .card`) también declara sobre
  // el componente: se recorre alternativa por alternativa, como los demás. Las
  // alternativas que son la zona a secas no traen componente y `alternatives`
  // ya las descarta: la zona entera se revisó arriba, sobre `zoneContexts`.
  for (const block of blocks) {
    for (const alt of alternatives(block)) {
      const bare = normalizeSelector(alt.bare);
      if (!alt.zone) {
        const names = globalNames.get(bare) ?? new Set();
        for (const name of block.decls.keys()) names.add(name);
        globalNames.set(bare, names);
        continue;
      }
      const key = `${alt.zone} ${bare}`;
      const rule = zoneComponents.get(key) ?? {
        label: `${zoneSelector(alt.zone)}${alt.sameElement ? '' : ' '}${alt.bare}`,
        bare,
        decls: new Map(),
      };
      for (const [name, entry] of block.decls) cascadeSet(rule.decls, name, entry);
      zoneComponents.set(key, rule);
    }
  }
  for (const { label, bare, decls } of zoneComponents.values()) {
    const declared = new Set([...decls.keys(), ...(globalNames.get(bare) ?? [])]);
    checkWrappers(decls, ` en "${label}"`, { skipInvalid: false, declared });
  }

  // R2 — no declarar el wrapper de color.
  for (const [name, { value, line }] of root) {
    if (!wrapperName(name)) continue;
    fail(
      'wrapper',
      `${name}: no overridees el wrapper de color. La librería lo define como `
      + `rgb(var(${name}-rgb)) en _root.scss, así que un rebrand se hace sobre `
      + `${name}-rgb con un triplete "R, G, B". Escribir "${value}" aquí gana sobre `
      + 'la indirección y las variantes con opacidad (RGBA) dejan de seguir el color.',
      line,
    );
  }

  // R3 — un role con rampa se rebrandea con 11 variables.
  const { roles: touchedRoles, gray: touchedGray } = touched(root);
  for (const role of touchedRoles) {
    if (!RAMPED_ROLES.includes(role)) {
      const leaves = RAMP_STEPS.filter((step) => root.has(`--bs-${role}-${step}-rgb`));
      if (leaves.length > 0) {
        warn(
          'rampa-inexistente',
          `--bs-${role}-${leaves[0]}-rgb: la librería no expone rampa para "${role}" `
          + `(sólo --bs-${role}-rgb). Estas variables no las lee nada.`,
          root.get(`--bs-${role}-${leaves[0]}-rgb`).line,
        );
      }
      continue;
    }
    const missing = [];
    if (!root.has(`--bs-${role}-rgb`)) missing.push(`--bs-${role}-rgb`);
    for (const step of RAMP_STEPS) {
      if (!root.has(`--bs-${role}-${step}-rgb`)) missing.push(`--bs-${role}-${step}-rgb`);
    }
    if (missing.length > 0) {
      fail(
        'rampa-incompleta',
        `Role "${role}" incompleto: rebrandear un role son 11 variables — el base `
        + `--bs-${role}-rgb más las 10 hojas (25, 50, 100, 200, 300, 400, 600, 700, 800, 900). `
        + `El 500 no se declara: sigue al base. Faltan ${missing.length}: ${missing.join(', ')}.`,
        root.get(`--bs-${role}-rgb`)?.line ?? null,
      );
    }
    const five = root.get(`--bs-${role}-500-rgb`);
    if (five && five.value.trim() !== `var(--bs-${role}-rgb)`) {
      fail(
        'paso-500',
        `--bs-${role}-500-rgb: el 500 debe seguir al base, es decir `
        + `var(--bs-${role}-rgb). Duplicar el valor deja los dos desincronizados `
        + 'en cuanto alguien cambie el base.',
        five.line,
      );
    }
  }

  if (touchedGray) {
    const missing = GRAY_STEPS
      .map((step) => `--bs-gray-${step}-rgb`)
      .filter((name) => !root.has(name));
    if (!root.has('--bs-gray-rgb')) missing.unshift('--bs-gray-rgb');
    if (missing.length > 0) {
      fail(
        'rampa-incompleta',
        'La rampa de grises se toca completa o no se toca: --bs-gray-rgb más los 11 '
        + `pasos 25..900 (aquí el 500 sí es un literal). Faltan: ${missing.join(', ')}.`,
        root.get('--bs-gray-rgb')?.line ?? null,
      );
    }
  }

  // R4 — superficies. Un theme que toca el cuerpo tiene que fijarlas todas: si
  // cambia el fondo y no el borde, el rebrand queda a medias. Uno que no toca
  // --bs-body-* (el bloque de un role, por ejemplo) se queda con las de Dynamic,
  // y eso no es un hallazgo: se anota.
  const touchesBody = root.has('--bs-body-bg-rgb') || root.has('--bs-body-color-rgb');
  if (!touchesBody) {
    note('superficie-heredada', 'El theme no declara superficies: se heredan de Dynamic');
  }
  for (const [name, why] of [
    ['--bs-body-bg-rgb', 'el fondo del documento'],
    ['--bs-body-color-rgb', 'el color de texto base'],
    ['--bs-border-color', 'el color de borde que comparten inputs, tarjetas y tablas'],
  ]) {
    if (!touchesBody || root.has(name)) continue;
    fail(
      'superficie-faltante',
      `Falta ${name}. Un theme que toca --bs-body-* fija también ${why}: sin esta `
      + 'variable el tema hereda el valor por defecto de la librería y el rebrand queda a medias.',
    );
  }
  const border = root.get('--bs-border-color');
  if (border && parseTriplet(border.value)) {
    fail(
      'border-color',
      `--bs-border-color: "${border.value}" es un triplete, pero esta variable no `
      + 'tiene pareja -rgb en la librería: se consume como color. Usa '
      + 'rgb(var(--bs-gray-100-rgb)) o rgb(R, G, B).',
      border.line,
    );
  }

  // R6 — sin :where().
  if (usesWhere) {
    fail(
      'where',
      'El theme usa :where(). Un override de Dynamic va en `:root, [data-bs-theme="dynamic"]`: '
      + ':where() tiene especificidad cero, así que las reglas de la librería le ganan.',
    );
  }

  // R7 — tipografía.
  for (const step of FONT_SIZE_STEPS) {
    const decl = root.get(`--bs-fs-${step}`);
    if (!decl) continue;
    fail(
      'tipografia',
      `--bs-fs-${step}: overridea --bs-rfs-fs-${step} en su lugar. --bs-fs-${step} es sólo el `
      + `alias público (apunta a var(--bs-rfs-fs-${step})); pisarlo desactiva el escalado `
      + 'responsive de RFS.',
      decl.line,
    );
  }
  for (const step of FONT_SIZE_STEPS) {
    if (!root.has(`--bs-rfs-fs-${step}`)) continue;
    if (wide.has(`--bs-rfs-fs-${step}`)) continue;
    if (!/(?<![\w-])[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?[sdl]?v(?:w|h|i|b|min|max)\b/i.test(root.get(`--bs-rfs-fs-${step}`).value)) continue;
    fail(
      'tipografia-breakpoint',
      `--bs-rfs-fs-${step} es fluida (depende del viewport) y se declara sólo en el contexto `
      + 'raíz. Sin su valor fijo en `@media (min-width: 1200px)` no tiene tope y sigue '
      + 'creciendo en desktop.',
      root.get(`--bs-rfs-fs-${step}`).line,
    );
  }

  // R7b — familia tipográfica. --bs-body-font-family es un alias de
  // --bs-font-sans-serif en el CSS de Dynamic, y .tooltip y .popover leen la
  // segunda: cambiar sólo el alias deja esos componentes en la fuente anterior.
  const bodyFont = root.get('--bs-body-font-family');
  if (bodyFont && !root.has('--bs-font-sans-serif')) {
    warn(
      'tipografia-familia',
      '--bs-body-font-family se declara sin --bs-font-sans-serif: tooltips y popovers leen '
      + '--bs-font-sans-serif y no siguen al cambio de fuente. Declara la familia en '
      + '--bs-font-sans-serif; --bs-body-font-family ya apunta a ella.',
      bodyFont.line,
    );
  }

  // R8 — monotonía de luminancia de cada rampa tocada.
  const ramps = [
    ...touchedRoles
      .filter((role) => RAMPED_ROLES.includes(role))
      .map((role) => ({ label: `role "${role}"`, name: (s) => `--bs-${role}-${s}-rgb` })),
    ...(touchedGray ? [{ label: 'la rampa de grises', name: (s) => `--bs-gray-${s}-rgb` }] : []),
  ];
  for (const ramp of ramps) {
    // El 500 queda fuera a propósito: apunta al base, que en los roles
    // respaldados por grises no ocupa su posición en la rampa.
    const steps = [];
    for (const step of RAMP_STEPS) {
      const { rgb, reason } = resolve(ramp.name(step), root);
      if (!rgb) {
        warn('rampa-irresoluble', `No se pudo evaluar la luminancia de ${ramp.label}: ${reason}.`);
        steps.length = 0;
        break;
      }
      steps.push({ step, line: root.get(ramp.name(step))?.line ?? null, lum: luminance(rgb) });
    }
    for (let i = 1; i < steps.length; i += 1) {
      const prev = steps[i - 1];
      const curr = steps[i];
      if (curr.lum < prev.lum) continue;
      fail(
        'monotonia',
        `${ramp.label}: el paso ${curr.step} (luminancia ${curr.lum.toFixed(4)}) no es más `
        + `oscuro que el ${prev.step} (${prev.lum.toFixed(4)}). Una rampa de Dynamic va de `
        + 'claro a oscuro sin excepciones — los componentes usan los pasos bajos como fondo '
        + 'y los altos como texto, y al invertirse el orden el par deja de contrastar.',
        curr.line,
      );
    }
  }

  // Las dos variables que gobiernan cada estado de un botón, en el orden en que
  // R10 arma sus casos: reposo, hover y active.
  const BUTTON_STATE_VARS = [
    ['--bs-btn-color', '--bs-btn-bg'],
    ['--bs-btn-hover-color', '--bs-btn-hover-bg'],
    ['--bs-btn-active-color', '--bs-btn-active-bg'],
  ];

  // Un bloque de botón que toque cualquiera de esas variables lleva ese botón a
  // R10, que mide también el reposo: en los contextos donde R10 lo mide, el par
  // horneado del mismo botón no se mide aparte. Un bloque global los cubre
  // todos; uno de zona, sólo esa zona.
  //
  // La cuenta va por variante, no por role: `.btn-primary` y
  // `.btn-outline-primary` son dos botones distintos con dos pares distintos, y
  // un bloque sobre uno no lleva el otro a R10. Compartir la clave haría las dos
  // cosas mal a la vez —callar el contorno porque el theme declaró el sólido, y
  // reportarlo dos veces cuando declara el contorno—, así que la clave es el
  // selector de la variante, el mismo `component` que lleva el par.
  const BUTTON_VARIANT = new RegExp(`^\\.btn-(outline-)?(${ROLES.join('|')})$`);
  const overriddenButtons = new Map();
  for (const block of blocks) {
    if (block.isRoot) continue;
    if (!BUTTON_STATE_VARS.flat().some((variable) => block.decls.has(variable))) continue;
    for (const { zone, bare } of alternatives(block)) {
      const variant = bare.trim().match(BUTTON_VARIANT);
      if (!variant) continue;
      const component = `.btn-${variant[1] ?? ''}${variant[2]}`;
      if (!overriddenButtons.has(component)) overriddenButtons.set(component, new Set());
      overriddenButtons.get(component).add(zone ?? '*');
    }
  }
  const measuredByR10 = (component, ctx) => {
    const zones = overriddenButtons.get(component);
    return Boolean(zones && (zones.has('*') || (ctx.zone && zones.has(ctx.zone))));
  };

  // Contextos en los que se mide un componente y también los pares horneados:
  // el bloque raíz y, además, cada zona declarada en el archivo. Un
  // `.btn-primary` escrito una sola vez se ve distinto dentro de
  // `[data-bs-theme="oscura"]` si la zona mueve alguna de las variables de las
  // que depende — y ese caso es justo el que se escapa al leer el CSS de arriba
  // abajo. Varias reglas de la misma zona se funden, y cada variable se
  // resuelve donde se declara, como en el navegador.

  /**
   * Contextos que hay que medir para un bloque. Uno escrito dentro de una zona
   * se mide sólo en ella. Uno global se mide en el raíz y en cada zona, salvo
   * en las que ya tienen un bloque propio para el mismo selector que redefine
   * la variable en cuestión: ahí manda el específico y medir el global sería
   * reportar algo que nunca se ve.
   */
  const redefinedInZone = (zoneName, bare, variable) => blocks.some(
    (other) => other.decls.has(variable)
      && alternatives(other).some((alt) => alt.zone === zoneName
        && normalizeSelector(alt.bare) === normalizeSelector(bare)),
  );

  const contextsFor = (zone, bare, variables) => {
    if (zone) return contexts.filter((ctx) => ctx.zone === zone);
    const declared = [variables].flat();
    return contexts.filter((ctx) => {
      if (!ctx.zone) return true;
      // El bloque global deja de verse en la zona en cuanto ésta tiene su
      // propio bloque para el mismo selector que toque alguna de estas
      // variables: los dos medirían el mismo par, porque los dos leen la capa
      // ya fundida del elemento, y el hallazgo saldría dos veces. Manda el
      // específico.
      return !declared.some((variable) => redefinedInZone(ctx.zone, bare, variable));
    });
  };

  /** Nombre con el que un lado aparece en el mensaje: la variable y su token. */
  const describe = (variable, resolved) => (
    resolved.token && resolved.token !== variable ? `${variable} (${resolved.token})` : variable
  );

  /**
   * Mide un lado de un par sobre un componente: la variable que lee, resuelta
   * en la capa del elemento y, por debajo, en la zona y el raíz. Si nadie la
   * declara, ni la librería ni el theme, se mide `fallback`. Un fondo
   * (`background`) `transparent` —el de `.list-group`, por ejemplo— no es un
   * color: lo que se ve detrás es la superficie del contexto, y contra eso hay
   * que medir. Un texto `transparent` no se puede medir: no se ve.
   */
  const measureSide = (ctx, element, variable, { fallback = null, background = false } = {}) => {
    const name = element.has(variable) || !fallback ? variable : fallback;
    const resolved = ctx.lookup(name, element);
    if (resolved.transparent) {
      // Un texto transparente no se ve, sea cual sea el fondo.
      if (!background) return { rgb: null, reason: `${name} es transparente: el texto no se ve`, variable: name };
      return { ...ctx.lookup('--bs-body-bg-rgb'), name: '--bs-body-bg-rgb', variable: name };
    }
    // No se pinta: no hay par que medir.
    if (resolved.unwrappedIn) {
      return {
        rgb: null,
        reason: `${resolved.unwrappedIn} vale un triplete sin envolver en rgb(), que no es un color`,
        unwrapped: resolved.unwrappedIn,
        variable: name,
      };
    }
    return { ...resolved, name: describe(name, resolved), variable: name };
  };

  /**
   * Un color escrito literal en el bloque del theme se acepta y se anota: se
   * mide tal cual, pero queda fuera del theme.
   */
  const noteLiteral = (element, side, label) => {
    const entry = element.get(side.variable);
    if (!entry || entry.source === 'defecto' || side.source !== 'literal') return;
    if (side.token !== side.variable) return;
    note(
      'literal',
      `${label}: "${entry.value}" es un color literal. Se mide tal cual, pero queda `
      + 'fuera del theme: cambiar el token no lo mueve.',
      entry.line,
    );
  };

  // R5 — contraste de las superficies secundarias. `.bg-body-secondary` y
  // `.bg-body-tertiary` pintan estos fondos y dejan encima el texto del cuerpo,
  // así que un theme que los redefine tiene que medirlos contra él: el
  // --bs-body-color-rgb del contexto o, si nadie lo declara, el de Dynamic.
  // Se mide en el raíz y en cada zona, porque una zona puede cambiar el fondo o
  // el texto por separado. Una zona que no declara ninguno de los dos ve el
  // mismo par que el raíz y no se vuelve a medir.
  for (const ctx of contexts) {
    const { lookup } = ctx;
    const bodyColor = lookup('--bs-body-color-rgb');
    for (const [name, utility] of [
      ['--bs-secondary-bg-rgb', '.bg-body-secondary'],
      ['--bs-tertiary-bg-rgb', '.bg-body-tertiary'],
    ]) {
      const decl = ctx.own.get(name) ?? root.get(name);
      if (!decl) continue;
      if (ctx.zone && !ctx.own.has(name) && !ctx.own.has('--bs-body-color-rgb')) continue;
      // Un valor que no es triplete, en el raíz o en la zona, lo rechaza R1.
      // Cualquier otro par que no se pueda resolver se avisa: saltarlo en
      // silencio daría por buena una superficie que nadie midió.
      if (!isTripletOrRgbVar(decl.value)) continue;
      const bg = lookup(name);
      const line = ctx.own.get(name)?.line ?? ctx.own.get('--bs-body-color-rgb')?.line ?? decl.line;
      if (!bodyColor.rgb || !bg.rgb) {
        if (explainedByR1(ctx, null, bodyColor, bg)) continue;
        warn(
          'contraste-irresoluble',
          `No se pudo medir ${name}${inContext(ctx)} contra el texto del cuerpo: `
          + `${bodyColor.reason ?? bg.reason}.`,
          line,
        );
        continue;
      }
      const ratio = contrast(bodyColor.rgb, bg.rgb);
      if (ratio >= minContrast) continue;
      warn(
        'contraste-superficie',
        `${name}${inContext(ctx)}: ${ratio.toFixed(2)}:1 entre --bs-body-color-rgb`
        + (ctx.own.has('--bs-body-color-rgb') || root.has('--bs-body-color-rgb')
          ? '' : ' (el de Dynamic, porque el theme no lo declara)')
        + ` y este fondo, por debajo del ${minContrast}:1 de WCAG 2.x AA. ${utility} pinta esta `
        + 'superficie con el texto del cuerpo encima.',
        line,
      );
    }
  }

  // Las variables genéricas cuya presencia en un bloque de botón dispara R10.
  // R13 las consulta para no medir dos veces el mismo botón con contorno.
  const R10_BUTTON_VARS = [
    '--bs-btn-color', '--bs-btn-bg',
    '--bs-btn-hover-color', '--bs-btn-hover-bg',
    '--bs-btn-active-color', '--bs-btn-active-bg',
  ];

  // R10 — botones que el theme redefine por selector. Bootstrap resuelve el
  // color de texto de `.btn-<role>` con color-contrast() en Sass, así que el
  // par real es el que quede después de estos overrides, no el que la librería
  // calculó. Sólido y con contorno se miden en reposo, en hover y en active,
  // cada uno con su texto y sobre el fondo que de verdad se pinta: un bloque
  // que sólo aclara el fondo de reposo y oscurece el texto deja los otros dos
  // estados con el texto oscuro sobre el relleno oscuro de la librería.
  const BUTTON_SELECTOR = new RegExp(`^\\.btn-(outline-)?(${ROLES.join('|')})$`);
  for (const block of blocks) {
    const fgDecl = block.decls.get('--bs-btn-color');
    const hoverDecl = block.decls.get('--bs-btn-hover-color');
    const bgDecl = block.decls.get('--bs-btn-bg');
    const hoverBgDecl = block.decls.get('--bs-btn-hover-bg');
    const activeDecl = block.decls.get('--bs-btn-active-color');
    const activeBgDecl = block.decls.get('--bs-btn-active-bg');
    if (!fgDecl && !hoverDecl && !bgDecl && !hoverBgDecl && !activeDecl && !activeBgDecl) continue;

    for (const { zone: altZone, bare: part } of alternatives(block)) {
      const match = part.trim().match(BUTTON_SELECTOR);
      if (!match) continue;
      const outline = Boolean(match[1]);
      const role = match[2];

      for (const ctx of contextsFor(altZone, part, BUTTON_STATE_VARS.flat())) {
        // Lo que se declara sobre el botón dentro de este contexto: lo que pone
        // la librería en `.btn-<role>` y los bloques del theme, globales y de
        // la zona, para el mismo selector.
        const element = ctx.element(['.btn', part.trim()]);
        const label = `${part.trim()}${inContext(ctx)}`;

        /*
         * Cada botón enseña tres pares, uno por estado. En el sólido los tres
         * rellenos los pinta la librería (`--bs-btn-<role>-{hover,active}-bg`,
         * los pasos 600 y 700 del role), así que se miden siempre: el theme
         * declara lo que quiera pisar y el resto sale de ahí.
         * En el de contorno, el relleno de hover y
         * de active sale de `--bs-btn-outline-<role>-{hover,active}-bg`, que la
         * librería cablea en `.btn-outline-<role>` y deja transparentes: si
         * nadie los declara, lo que se ve detrás es la superficie del contexto
         * y contra eso mide measureSide. Un theme que los declare, en el raíz,
         * en la zona o sobre el botón, pinta ese relleno y se mide contra él.
         * El texto de cada estado es el que declara la librería en el botón
         * (`--bs-btn-outline-<role>-hover-color`…), salvo que el theme lo pise.
         */
        const surface = () => measureSide(ctx, element, '--bs-body-bg-rgb', { background: true });
        // El relleno sale del token que cablea la librería en el botón, o de lo
        // que declare un ancestro: la zona o el raíz, que llega a la zona ya
        // calculado. Si vale `transparent`, measureSide cae a la superficie.
        const fill = (variable) => (element.has(variable) || ctx.own.has(variable) || root.has(variable)
          ? measureSide(ctx, element, variable, { background: true })
          : surface());
        // ¿El texto que gana sobre el botón lo pone el theme, en este bloque o
        // en otro con el mismo selector, o es el de la librería?
        const fromTheme = (variable) => element.has(variable)
          && element.get(variable).source !== 'defecto';
        const cases = outline
          ? [
            {
              stateLabel: 'en reposo',
              decl: fgDecl ?? bgDecl,
              fg: measureSide(ctx, element, '--bs-btn-color'),
              bg: surface(),
              themeFg: fromTheme('--bs-btn-color'),
            },
            {
              stateLabel: 'en hover',
              decl: hoverDecl ?? hoverBgDecl ?? fgDecl,
              fg: measureSide(ctx, element, '--bs-btn-hover-color'),
              bg: fill('--bs-btn-hover-bg'),
              themeFg: fromTheme('--bs-btn-hover-color'),
            },
            {
              stateLabel: 'en active',
              decl: activeDecl ?? activeBgDecl ?? fgDecl,
              fg: measureSide(ctx, element, '--bs-btn-active-color'),
              bg: fill('--bs-btn-active-bg'),
              themeFg: fromTheme('--bs-btn-active-color'),
            },
          ]
          : [
            {
              stateLabel: null,
              decl: fgDecl ?? bgDecl,
              fg: measureSide(ctx, element, '--bs-btn-color'),
              bg: measureSide(ctx, element, '--bs-btn-bg', { background: true }),
              themeFg: Boolean(fgDecl),
            },
            {
              stateLabel: 'en hover',
              decl: hoverDecl ?? hoverBgDecl ?? fgDecl ?? bgDecl,
              fg: measureSide(ctx, element, '--bs-btn-hover-color'),
              bg: measureSide(ctx, element, '--bs-btn-hover-bg', { background: true }),
              themeFg: fromTheme('--bs-btn-hover-color'),
            },
            {
              stateLabel: 'en active',
              decl: activeDecl ?? activeBgDecl ?? fgDecl ?? bgDecl,
              fg: measureSide(ctx, element, '--bs-btn-active-color'),
              bg: measureSide(ctx, element, '--bs-btn-active-bg', { background: true }),
              themeFg: fromTheme('--bs-btn-active-color'),
            },
          ];

        for (const buttonCase of cases) {
          const where = buttonCase.stateLabel ? `${label}, ${buttonCase.stateLabel}` : label;
          const { fg, bg } = buttonCase;
          noteLiteral(element, fg, `${where} color de texto`);
          noteLiteral(element, bg, `${where} fondo`);
          if (!fg.rgb || !bg.rgb) {
            if (explainedByR1(ctx, element, fg, bg)) continue;
            warn(
              'contraste-irresoluble',
              `No se pudo medir "${where}": ${fg.reason ?? bg.reason}.`,
              buttonCase.decl?.line ?? null,
            );
            continue;
          }
          const ratio = contrast(fg.rgb, bg.rgb);
          if (ratio >= minContrast) continue;
          fail(
            'contraste-boton',
            `"${where}": ${ratio.toFixed(2)}:1 entre el texto ${fg.name} y el fondo ${bg.name}, `
            + `por debajo del ${minContrast}:1 que pide WCAG 2.x AA para texto normal. `
            + (ctx.zone && !altZone
              ? `El botón se declara una sola vez, pero dentro de la zona "${ctx.zone}" alguna de `
                + 'las variables de las que depende vale otra cosa. Dale a la zona su propio '
                + `bloque \`${zoneSelector(ctx.zone)} ${part.trim()}\`.`
              : (buttonCase.themeFg
                ? 'El theme fija ese color de texto: o se aclara el fondo, o se oscurece el texto.'
                : `El theme no lo fija, así que el botón conserva el que Bootstrap horneó `
                  + `para "${role}".`)),
            buttonCase.decl?.line ?? null,
          );
        }
      }
    }
  }

  /** Dónde cierra el `[` o el `(` que abre en `start`. */
  const closing = (text, start) => {
    let depth = 0;
    let quote = null;
    for (let i = start; i < text.length; i += 1) {
      const char = text[i];
      if (char === '\\') i += 1;
      else if (quote) quote = char === quote ? null : quote;
      else if (char === '"' || char === "'") quote = char;
      else if (char === '[' || char === '(') depth += 1;
      else if (char === ']' || char === ')') {
        depth -= 1;
        if (depth === 0) return i;
      }
    }
    return text.length - 1;
  };

  /**
   * Las clases de primer nivel de un compuesto y si el compuesto es sólo eso:
   * una sucesión de clases, sin tipo, id, atributo, estado, `:not()` ni nada
   * escapado. `a.nav-link.active` no lo es —sólo alcanza a los enlaces que son
   * `<a>`, y los pills de la librería son `<button>`—, y en
   * `.nav-link\+featured.active` la clase de verdad no es `nav-link`.
   *
   * Las clases se recogen a mano y no con una expresión regular porque lo que
   * va dentro de un argumento (`:not(.nav-pills)`) o de un atributo
   * (`[data-label="].nav-pills"]`) no selecciona por sí mismo.
   */
  const readCompound = (compound) => {
    const classes = [];
    for (let i = 0; i < compound.length; i += 1) {
      const char = compound[i];
      if (char === '\\') i += 1;
      else if (char === '[') i = closing(compound, i);
      else if (char === '.' || char === ':') {
        const start = i + (compound[i + 1] === ':' ? 2 : 1);
        const name = /^[\w-]+/.exec(compound.slice(start))?.[0];
        if (!name) continue;
        let end = start + name.length - 1;
        if (compound[end + 1] === '(') end = closing(compound, end + 1);
if (char === '.' && compound[end + 1] !== '\\') classes.push(name);
        i = end;
      }
    }
    return { classes, plain: /^(?:\.[\w-]+)+$/.test(compound) };
  };

  /**
   * ¿Lleva el compuesto la clase `.nav-pills` en su primer nivel? No cuenta una
   * clase más larga (`.nav-pills-extra`).
   */
  const hasPillsClass = (compound) => readCompound(compound).classes.includes('nav-pills');

  /**
   * Elementos de un pill activo para un selector, del contenedor al enlace. Si
   * el selector apunta al propio `.nav-pills` (o a uno cualificado, como
   * `.sidebar .nav-pills`), es el mismo elemento. Si apunta a un descendiente
   * (`.nav-pills .nav-link.active`), el enlace es una capa aparte que hereda
   * del contenedor.
   */
  const pillElements = (selector) => {
    // Compuestos en las posiciones pares y combinadores en las impares, para
    // poder recortar el ancestro sin perder un `>` o un `+`.
    const pieces = splitCompounds(normalizeSelector(selector));
    const compounds = pieces.filter((_, i) => i % 2 === 0);
    const last = compounds.length - 1;
    // Cada `.nav-pills` del selector es un contenedor, del exterior al interior
    // (`.nav-pills.outer .nav-pills`): el interior hereda lo que el exterior
    // ya resolvió. Sólo es ancestro si lo sigue un espacio o `>`; detrás de `+`
    // o `~` es un hermano y no le pasa nada.
    const isAncestor = (i) => i === last || /^\s*>?\s*$/.test(pieces[2 * i + 1]);
    const containers = compounds.flatMap((compound, i) => (hasPillsClass(compound) && isAncestor(i) ? [i] : []));
    if (containers.length === 0) return [[...new Set(['.nav-pills', selector])]];
    const groups = containers.map((i) => [...new Set(['.nav-pills', i === last ? selector : pieces.slice(0, 2 * i + 1).join('')])]);
    if (containers.at(-1) !== last) groups.push([selector]);
    return groups;
  };

  /**
   * El contenedor al que un selector le pinta el pill activo, o null si no se
   * lo pinta a ninguno. Es el enlace activo escrito dentro de su contenedor:
   * compuestos de la cadena de la barra (`.nav-item`, `.nav-link`, `.active`)
   * unidos por descendiente o `>`, el último nombrando el enlace, y ninguno
   * pidiendo nada más. Fuera de esa forma —un estado, un atributo, otro
   * descendiente— saber a qué enlaces llega el bloque pide el HTML, que el
   * validador no ve: no cuenta como corrección, y el par del contenedor se
   * sigue midiendo sin él.
   */
  const PILL_CHAIN = ['nav-item', 'nav-link', 'active'];
  const activeLinkOf = (selector) => {
    const pieces = splitCompounds(normalizeSelector(selector));
    const compounds = pieces.filter((_, i) => i % 2 === 0);
    const groups = pillElements(selector);
    if (groups.length < 2) return null;
    const index = compounds.findLastIndex(hasPillsClass);
    const path = compounds.slice(index + 1);
    // Un `.nav-pills` dentro de otro es otro contenedor, no un enlace.
    if (path.length === 0) return null;
    const steps = path.map(readCompound);
    if (pieces.slice(2 * index + 1).filter((_, i) => i % 2 === 0)
      .some((piece) => !/^\s*>?\s*$/.test(piece))) return null;
    if (!steps.every(({ classes, plain }) => plain && classes.length > 0
      && classes.every((name) => PILL_CHAIN.includes(name)))) return null;
    const { classes } = steps.at(-1);
    const paints = classes.includes('nav-link') || (classes.length === 1 && classes[0] === 'active');
    return paints ? groups.at(-2) : null;
  };

  // Los bloques del enlace activo, con el contenedor al que le pintan el pill.
  // Los de zona entran por su selector sin prefijo; es `element()` quien
  // descarta los de otra zona.
  const activeLinks = [];
  for (const block of blocks) {
    for (const { bare } of alternatives(block)) {
      if (isRootPrelude(bare)) continue;
      const container = activeLinkOf(bare);
      if (container) activeLinks.push({ container, selector: bare });
    }
  }

  /**
   * ¿Apunta el selector a algo de dentro del contenedor y no al contenedor
   * mismo? `.nav-pills.outer .nav-pills` es otro contenedor; `.nav-pills
   * .dropdown-menu`, un descendiente.
   */
  const insidePills = (selector) => {
    const compounds = splitCompounds(normalizeSelector(selector)).filter((_, i) => i % 2 === 0);
    return pillElements(selector).length > 1 && !hasPillsClass(compounds.at(-1));
  };

  /**
   * ¿Alcanza un bloque del enlace a este contenedor? Sí cuando todos los
   * selectores de contenedor que nombra casan también con él:
   * `.nav-pills .nav-link.active` vale dentro de `.sidebar .nav-pills`, pero
   * `.sidebar .nav-pills .nav-link.active` no toca al `.nav-pills` de fuera.
   */
  const reachesContainer = (link, container) => {
    const matches = new Set(container.map(normalizeSelector));
    return link.container.every((selector) => matches.has(normalizeSelector(selector)));
  };

  // R11 — pill activo de .nav-pills, en cada contexto donde se vea. Sin fondo
  // propio, el pill activo usa el de la librería en `.nav-pills`:
  // var(--bs-gray-50).
  //
  // Se mide en el elemento que lo pinta, el enlace activo dentro del
  // contenedor, con la capa del contenedor y la del enlace, y no en el bloque
  // que declara la variable: un theme que rompe el par en `.nav-pills` y lo
  // corrige en `.nav-pills .nav-link.active` no enseña ningún pill roto. Cada
  // pill se mide una vez por contexto, aunque varios bloques declaren sobre él,
  // y lo reporta el del enlace si lo hay: es quien lo pinta. Si no, el bloque
  // cuyo texto gana la cascada en el elemento.
  const pending = [];
  for (const block of blocks) {
    const fgDecl = block.decls.get('--bs-nav-pills-link-active-color');
    if (!fgDecl) continue;
    // Cada selector de la lista es una alternativa, con su propio prefijo de
    // zona: se mide por separado, con lo que se declara sobre él y no sobre las
    // otras.
    for (const { zone: altZone, bare: part, sameElement } of alternatives(block)) {
      // `:root` no es un pill: lo que declara ahí lo pisa la librería en
      // `.nav-pills`.
      if (isRootPrelude(part)) continue;
      const groups = pillElements(part);
      const link = activeLinkOf(part);
      // Un descendiente que no pinta ningún pill no se mide: lo que
      // `.nav-pills .dropdown-menu` declare no lo lee ningún enlace activo.
      if (!link && insidePills(part)) continue;
      const container = link ?? groups.at(-1);
      const layer = activeLinks
        .filter((other) => reachesContainer(other, container))
        .map((other) => other.selector);
      const elements = [
        ...(link ? groups.slice(0, -1) : groups),
        ...(layer.length > 0 ? [[...new Set(layer)]] : []),
      ];
      const key = JSON.stringify([...new Set(container.map(normalizeSelector))].sort());
      const selector = altZone ? `${zoneSelector(altZone)}${sameElement ? '' : ' '}${part}` : part;
      for (const ctx of contextsFor(altZone, part, '--bs-nav-pills-link-active-color')) {
        pending.push({
          ctx,
          elements,
          line: fgDecl.line,
          rank: link ? 1 : 0,
          key: `${ctx.zone ?? ''}|${key}`,
          where: `${selector}${inContext(ctx)}`,
        });
      }
    }
  }

  const claims = new Map();
  for (const { key, rank } of pending) claims.set(key, Math.max(claims.get(key) ?? 0, rank));
  const measured = new Set();
  for (const {
    ctx, elements, key, rank, ...first
  } of pending) {
    // El pill, no el bloque: varios bloques declaran sobre el mismo y la
    // medición es una sola.
    if (rank < claims.get(key) || measured.has(key)) continue;
    measured.add(key);
    const element = ctx.element(...elements);
    const winner = element.get('--bs-nav-pills-link-active-color');
    const { where, line } = pending.find((other) => other.key === key && other.rank === rank
      && winner?.source !== 'defecto' && other.line === winner?.line) ?? first;
    const fg = measureSide(ctx, element, '--bs-nav-pills-link-active-color');
    const bg = measureSide(ctx, element, '--bs-nav-pills-link-active-bg', { background: true });
    noteLiteral(element, fg, `${where} --bs-nav-pills-link-active-color`);
    noteLiteral(element, bg, `${where} --bs-nav-pills-link-active-bg`);
    if (!fg.rgb || !bg.rgb) {
      if (explainedByR1(ctx, element, fg, bg)) continue;
      warn(
        'contraste-irresoluble',
        `No se pudo medir el pill activo de "${where}": ${fg.reason ?? bg.reason}.`,
        line,
      );
      continue;
    }
    const ratio = contrast(fg.rgb, bg.rgb);
    if (ratio < minContrast) {
      fail(
        'contraste-nav-pills',
        `Pill activo en "${where}": ${ratio.toFixed(2)}:1 entre ${fg.name} y ${bg.name}, `
        + `por debajo del ${minContrast}:1 de WCAG 2.x AA. El pill activo `
        + 'es el único elemento de la barra que lleva fondo sólido: si su par no contrasta, '
        + 'la opción seleccionada es la menos legible de todas.',
        line,
      );
    }
  }

  /*
   * Una zona que no mueve ninguno de los dos lados de un par lo deja exactamente
   * como está en el raíz: mismo color, mismo ratio, misma línea. Reportarlo otra
   * vez por cada zona multiplica la cuenta sin añadir un solo problema, y manda
   * el arreglo al sitio equivocado —pide declarar algo dentro de la zona cuando
   * lo que hay que tocar es el raíz—. Cada zona se compara con el raíz por lo
   * que RESUELVE, no por lo que declara: una zona puede reescribir el token y
   * llegar al mismo color, y eso tampoco es un hallazgo nuevo. Un lado que no
   * se resuelve repite al raíz si falla por la misma razón.
   */
  const sameRgb = (a, b) => a && b && a.r === b.r && a.g === b.g && a.b === b.b;
  const sameSide = (a, b) => (a.rgb ? sameRgb(a.rgb, b.rgb) : !b.rgb && a.reason === b.reason);
  const repeatsRoot = (rootSides, fg, bg) => rootSides
    && sameSide(fg, rootSides.fg) && sameSide(bg, rootSides.bg);
  // Línea de un hallazgo de par: la primera de `names` que declara el contexto y,
  // sólo en el raíz, la del token del que sale cada lado o donde falla su cadena
  // (en una zona ese token puede resolverse en el raíz, no en la zona).
  const pairLine = (ctx, names, sides = []) => [
    ...names,
    ...(ctx.zone ? [] : sides.map((side) => side.token ?? side.origin)),
  ].map((name) => ctx.own.get(name)?.line).find((line) => line != null) ?? ctx.line;
  const BODY_PAIR = ['--bs-body-color-rgb', '--bs-body-bg-rgb'];

  // R12 — el par cuerpo/fondo de cada contexto. Una zona reescribe la paleta de
  // su subárbol, así que hay que medirlo otra vez dentro de ella. Lo que la zona
  // no declara vale lo que valía en el raíz, ya calculado: un texto del raíz que
  // apunta a un token no cambia porque la zona cambie el token.
  //
  // El raíz se mide igual que las zonas, y antes que ellas. Antes sólo se medían
  // las zonas, así que un raíz con el par roto no se reportaba por sí mismo: lo
  // delataba cada zona que lo heredaba, repetido y señalando el sitio
  // equivocado. Midiéndolo aquí sale una vez, donde está el arreglo.
  let rootBody = null;
  for (const ctx of contexts) {
    const bg = ctx.lookup('--bs-body-bg-rgb');
    const fg = ctx.lookup('--bs-body-color-rgb');
    const where = ctx.zone ? zoneSelector(ctx.zone) : ':root';

    if (!ctx.zone) rootBody = { fg, bg };
    // La zona que resuelve el mismo par que el raíz no añade nada: ya se
    // reportó arriba, y el arreglo está allí.
    else if (repeatsRoot(rootBody, fg, bg)) continue;

    if (!fg.rgb || !bg.rgb) {
      if (!explainedByR1(ctx, null, fg, bg)) {
        warn(
          'contraste-irresoluble',
          ctx.zone
            ? `No se pudo medir el cuerpo de la zona "${ctx.zone}": ${fg.reason ?? bg.reason}.`
            : `No se pudo medir el cuerpo del documento: ${fg.reason ?? bg.reason}.`,
          pairLine(ctx, BODY_PAIR, [fg, bg]),
        );
      }
      continue;
    }

    const ratio = contrast(fg.rgb, bg.rgb);
    if (ratio >= minContrast) continue;
    fail(
      ctx.zone ? 'contraste-zona' : 'contraste-cuerpo',
      (ctx.zone ? `Zona "${ctx.zone}"` : 'El cuerpo del documento')
      + `: ${ratio.toFixed(2)}:1 entre --bs-body-color-rgb y `
      + `--bs-body-bg-rgb, por debajo del ${minContrast}:1 de WCAG 2.x AA. Todo el texto `
      + `de ${where} hereda este par, así que ${ctx.zone ? 'la zona entera queda' : 'la página entera queda'} `
      + 'ilegible, no un componente.',
      pairLine(ctx, BODY_PAIR, [fg, bg]),
    );
  }

  /*
   * El enlace se mide declare el contexto su color o no. Lo que una zona hereda
   * del raíz es un color ya resuelto contra la paleta clara, así que la zona que
   * sólo oscurece el fondo lo deja igual: ése es justo el caso que hay que
   * reportar. Condicionarlo a la declaración haría que la regla sólo revisara
   * los themes que ya habían pensado en el enlace. Como el cuerpo, se mide
   * primero en el raíz y una zona sólo lo reporta si cambia el enlace o el fondo.
   */
  let rootLink = null;
  for (const ctx of contexts) {
    const bg = ctx.lookup('--bs-body-bg-rgb');
    // Un fondo sin resolver ya lo avisó el par del cuerpo.
    if (!bg.rgb) continue;
    const link = ctx.lookup('--bs-link-color-rgb');
    if (!ctx.zone) rootLink = { fg: link, bg };
    else if (repeatsRoot(rootLink, link, bg)) continue;

    const label = ctx.zone ? `de la zona "${ctx.zone}"` : 'del documento';
    if (!link.rgb) {
      if (explainedByR1(ctx, null, link)) continue;
      warn(
        'contraste-irresoluble',
        `No se pudo medir el enlace ${label}: ${link.reason}.`,
        pairLine(ctx, ['--bs-link-color-rgb'], [link]),
      );
      continue;
    }
    const ratio = contrast(link.rgb, bg.rgb);
    if (ratio >= minContrast) continue;
    const rule = ctx.zone ? 'contraste-enlace-zona' : 'contraste-enlace';
    const detail = (ctx.zone ? `Zona "${ctx.zone}"` : 'El documento')
      + `: el enlace da ${ratio.toFixed(2)}:1 entre --bs-link-color-rgb y el fondo `
      + `${ctx.zone ? 'de la zona' : 'del cuerpo'}, bajo el ${minContrast}:1 de WCAG 2.x AA.`;
    const line = pairLine(ctx, ['--bs-link-color-rgb'], [link, bg]);
    if (ratio >= 3) {
      warn(
        rule,
        `${detail} Pasa el 3:1 de componente gráfico, así que el enlace se distingue del `
        + 'fondo, pero su texto no llega a AA. Revísalo con diseño antes de darlo por bueno.',
        line,
      );
      continue;
    }
    fail(rule, `${detail} Ni siquiera llega al 3:1 mínimo para distinguirse del fondo.`, line);
  }

  // R13 — pares horneados. Son los que la librería resuelve por su cuenta y el
  // theme no declara: siguen igual después del rebrand, y por eso hay que
  // medirlos explícitamente. Se comprueban en el raíz y dentro de cada zona,
  // porque una zona que mueve la superficie los cambia sin tocar ninguno.
  // Un role que sólo cambia dentro de una zona también arrastra sus pares: la
  // zona mueve `--bs-<role>-rgb` y el texto horneado se queda como estaba. Y un
  // theme que sólo redefine `--bs-<role>-text-bg-color`, en el raíz o en una
  // zona, cambia el texto de `.text-bg-<role>` sin tocar el role: también se
  // mide.
  const textBgRoles = (decls) => ROLES.filter((role) => decls.has(`--bs-${role}-text-bg-color`));
  const pairRoles = [...new Set([
    ...touchedRoles,
    ...textBgRoles(root),
    ...zoneContexts.flatMap((ctx) => [...touched(ctx.own).roles, ...textBgRoles(ctx.own)]),
  ])];
  // `.text-bg-<role>` se mide para todos los roles, toque el theme el role o
  // no: su texto por defecto apunta a otros tokens (`--bs-white`,
  // `--bs-gray-700`, `--bs-black`), y un theme o una zona que sólo cambia uno
  // de ellos lo mueve sin declarar nada del role.
  const isTextBg = (pair) => pair.component === `.text-bg-${pair.role}`;
  // El contorno en reposo tampoco depende del role: una zona que oscurece la
  // superficie lo deja ilegible sin que el theme declare nada de él.
  const isOutlineRest = (pair) => pair.component === `.btn-outline-${pair.role}` && !pair.outline;
  // Los pares de `.btn-outline-<role>` se generan para todos los roles; qué
  // estado se mide y en qué contexto lo decide el bucle, que mira si el relleno
  // está declarado donde se está midiendo.
  const bakedPairs = [
    ...BAKED_PAIRS,
    ...pairRoles.flatMap((role) => bakedRolePairs(role)
      .filter((pair) => !isTextBg(pair) && !pair.outline && !isOutlineRest(pair))),
    ...ROLES.flatMap((role) => bakedRolePairs(role).filter(isTextBg)),
    ...ROLES.flatMap((role) => bakedRolePairs(role)
      .filter((pair) => pair.outline || isOutlineRest(pair))),
  ];

  // El mismo par con la paleta por defecto, sin nada del theme: la referencia
  // para saber si un par por debajo del umbral ya lo estaba sin el theme.
  const [libraryContext] = buildContexts([], new Map());

  for (const pair of bakedPairs) {
    // Lo que el raíz resolvió para este par, o null si allí no se midió. El
    // raíz es el primer contexto, así que para cuando llega una zona ya está.
    let rootSides = null;
    for (const ctx of contexts) {
      // Un botón con override propio no es un par horneado: lo mide R10, que
      // conoce el bloque concreto y el contexto en el que se ve.
      if (pair.onlyWithoutOverride && measuredByR10(pair.component, ctx)) continue;

      // La capa del elemento reúne lo que se declara sobre los selectores del
      // componente (`.list-group` para una lista, `.alert-<role>` para una
      // alerta…), en la librería y en el theme, globales o propios de la zona.
      // Sin esto, un theme que arregla el par en un bloque de componente
      // seguiría apareciendo por debajo del umbral.
      const element = ctx.element(...pair.owners);
      if (pair.outline) {
        /*
         * Un estado del botón con contorno sólo se mide si su relleno está
         * declarado aquí: sobre el propio botón, en la zona que se está
         * midiendo o en el raíz, que llega a la zona. Sin el token la variante
         * lo deja transparente y se ve la superficie, que es lo que ya miden
         * las demás reglas; declararlo en una zona no convierte en medible el
         * botón intacto del raíz. Y se mira estado por estado, así que el
         * relleno de hover no arrastra al active.
         */
        const fillDeclared = element.has(pair.fill) || ctx.own.has(pair.fill) || root.has(pair.fill);
        if (!fillDeclared) continue;
        /*
         * Si el theme declara una variable genérica sobre el botón, lo mide
         * R10, que conoce el bloque y el estado. La capa que se consulta es la
         * del selector de la variante y no la del elemento, que funde también
         * lo declarado sobre `.btn`: R10 sólo procesa `.btn-<role>` y
         * `.btn-outline-<role>`, así que un bloque `.btn` compartido no mide
         * este botón y no puede apagar el par. Vale por contexto, porque un
         * bloque que sólo existe dentro de una zona no cubre el raíz.
         */
        const variantLayer = ctx.element([pair.component]);
        if (R10_BUTTON_VARS.some(
          (name) => variantLayer.has(name) && variantLayer.get(name).source !== 'defecto',
        )) continue;
      }
      const fg = measureSide(ctx, element, pair.fg.variable);
      const bg = measureSide(ctx, element, pair.bg.variable, { background: true });
      if (!ctx.zone) rootSides = { fg, bg };
      else if (repeatsRoot(rootSides, fg, bg)) continue;
      const where = `${pair.component}${inContext(ctx)}${pair.stateLabel ? `, ${pair.stateLabel}` : ''}`;

      if (!fg.rgb || !bg.rgb) {
        if (explainedByR1(ctx, element, fg, bg)) continue;
        warn(
          'contraste-irresoluble',
          `No se pudo medir "${where}": ${fg.reason ?? bg.reason}.`,
        );
        continue;
      }

      const ratio = contrast(fg.rgb, bg.rgb);
      if (ratio >= minContrast) continue;

      const libraryElement = libraryContext.element(...pair.owners);
      const baseFg = measureSide(libraryContext, libraryElement, pair.fg.variable);
      const baseBg = measureSide(libraryContext, libraryElement, pair.bg.variable, { background: true });
      const baseline = baseFg.rgb && baseBg.rgb ? contrast(baseFg.rgb, baseBg.rgb) : null;
      const fgEntry = element.get(pair.fg.variable);
      const line = (fgEntry?.source === 'defecto' ? null : fgEntry?.line)
        ?? ctx.own.get(pair.fg.variable)?.line
        ?? root.get(pair.fg.variable)?.line
        // Si el theme no declara el texto, la línea útil es la del relleno que
        // sí declara: es lo que trajo el par por debajo del umbral.
        ?? (pair.fill && (element.get(pair.fill)?.line
          ?? ctx.own.get(pair.fill)?.line ?? root.get(pair.fill)?.line))
        ?? null;

      // Si el par ya está por debajo del umbral con la paleta por defecto y aquí
      // no empeora de forma apreciable, no lo introduce el theme. La tolerancia
      // es relativa porque estos pares se mueven unas décimas al cambiar el
      // color y esa diferencia no es información para nadie. Los pares no
      // corregibles se saltan esto: su aviso explica mejor qué hacer.
      //
      // Un par sin fondo propio se mide contra la superficie del contexto. Si
      // el contexto la movió —una zona oscura—, el par ya no es el de la
      // librería aunque el número se parezca: lo introdujo el theme.
      const sameSurface = !pair.quietWhenPreexisting
        || (baseBg.rgb && contrast(bg.rgb, baseBg.rgb) < SAME_SURFACE_MAX);
      if (!pair.notFixable && baseline !== null && baseline < minContrast
        && ratio >= baseline * 0.9 && sameSurface) {
        /*
         * Algunos pares vienen de fábrica rozando el umbral: Dynamic pinta el
         * contorno de success, warning y danger entre 4.19 y 4.36 sobre su
         * propio fondo. Avisar de eso en cada theme no le dice nada a nadie —no
         * lo introdujo— y, como --strict se tiñe con cualquier aviso, dejaría a
         * la herramienta sin salida 0 posible. Se callan, pero sólo mientras
         * sigan como estaban: sobre la misma superficie y sin empeorar de
         * verdad. Si no, caen como error.
         */
        if (pair.quietWhenPreexisting) continue;
        warn(
          'contraste-preexistente',
          `"${where}": ${ratio.toFixed(2)}:1 entre ${fg.name} y ${bg.name}, bajo el `
          + `${minContrast}:1 de WCAG 2.x AA, pero con la paleta por defecto de Dynamic este `
          + `par ya da ${baseline.toFixed(2)}:1; no lo introduce el theme.`,
          line,
        );
        continue;
      }

      /*
       * Un par que ninguna declaración del theme puede cambiar no es un error:
       * sería pedir un arreglo que no existe. Se avisa, se dice por qué, y la
       * salida del proceso no se tiñe por él.
       */
      if (pair.notFixable) {
        warn(
          'contraste-horneado',
          `"${where}": ${ratio.toFixed(2)}:1 entre ${fg.name} y ${bg.name}, por debajo del `
          + `${minContrast}:1 que pide WCAG 2.x AA para texto normal`
          + (baseline !== null ? ` (con la paleta por defecto este par da ${baseline.toFixed(2)}:1)` : '')
          + `. Aquí ${pair.why}`
          + ': **no corregible desde el theme; evitar la clase** con este role, o cambiar el '
          + 'color del role hasta que el par contraste.',
          line,
        );
        continue;
      }

      // Un par puede traer su propia instrucción: la genérica —declarar el
      // texto en el bloque de la zona— no sirve cuando la librería fija la
      // variable en el selector del componente, porque lo del elemento gana
      // sobre lo heredado y el arreglo no haría nada.
      const fixText = pair.fix
        ?? `Declara ${pair.fg.variable}${ctx.zone ? ` dentro de la zona "${ctx.zone}"` : ''} `
        + 'para que el componente deje de heredar el valor de la librería.';

      fail(
        'contraste-horneado',
        `"${where}": ${ratio.toFixed(2)}:1 entre ${fg.name} y ${bg.name}, por debajo del `
        + `${minContrast}:1 que pide WCAG 2.x AA para texto normal`
        + (baseline !== null ? ` (con la paleta por defecto este par da ${baseline.toFixed(2)}:1)` : '')
        + `. Aquí ${pair.why}: es un par que la librería resuelve por su cuenta y que el `
        + `rebrand no toca. ${fixText}`,
        line,
      );
    }
  }

  return { errors, warnings, notes };
}

// -- CLI --------------------------------------------------------------------

function main(argv) {
  const args = argv.slice(2);
  const positional = [];
  let minContrast = AA_NORMAL_TEXT;
  let strict = false;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--min-contrast') {
      minContrast = Number(args[i + 1]);
      i += 1;
    } else if (args[i] === '--strict') {
      strict = true;
    } else if (args[i] === '-h' || args[i] === '--help') {
      process.stdout.write('uso: theme-validate.mjs <theme.css> [--min-contrast 4.5] [--strict]\n');
      return 0;
    } else {
      positional.push(args[i]);
    }
  }
  if (positional.length !== 1 || !Number.isFinite(minContrast)) {
    process.stderr.write('uso: theme-validate.mjs <theme.css> [--min-contrast 4.5] [--strict]\n');
    return 2;
  }

  const file = path.resolve(positional[0]);
  let css;
  try {
    css = fs.readFileSync(file, 'utf8');
  } catch (error) {
    process.stderr.write(`No se pudo leer ${file}: ${error.message}\n`);
    return 2;
  }

  const { errors, warnings, notes } = validate(css, { minContrast });
  const rel = path.relative(process.cwd(), file);
  const render = (entry, kind) => {
    const where = entry.line ? `${rel}:${entry.line}` : rel;
    return `${kind} ${where}  [${entry.rule}]\n  ${entry.message}\n`;
  };

  // Las notas van a stdout: no son hallazgos, y mezclarlas con los avisos haría
  // que un CSS correcto pareciera tener algo que arreglar.
  for (const entry of notes) process.stdout.write(render(entry, 'nota  '));
  for (const warning of warnings) process.stderr.write(render(warning, 'aviso '));
  for (const error of errors) process.stderr.write(render(error, 'error '));

  if (errors.length > 0) {
    process.stderr.write(`\n${errors.length} error(es), ${warnings.length} aviso(s) en ${rel}.\n`);
    return 1;
  }
  if (strict && warnings.length > 0) {
    process.stderr.write(`\n0 errores, ${warnings.length} aviso(s) en ${rel} (--strict).\n`);
    return 1;
  }
  process.stdout.write(`${rel}: sin errores (${warnings.length} aviso(s)).\n`);
  return 0;
}

// realpath: instalado como `bin` del paquete, argv[1] es el enlace simbólico de node_modules/.bin.
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  process.exit(main(process.argv));
}

export { main };
