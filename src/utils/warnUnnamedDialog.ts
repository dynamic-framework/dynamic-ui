/**
 * Dialogs already reported, keyed by component and name, so the same unnamed
 * one only warns once per page load however often it reopens.
 */
const warnedDialogs = new Set<string>();

/**
 * Warns, once per dialog and only outside production builds, that a dialog has
 * nothing to take its accessible name from.
 *
 * A `role="dialog"` with no name is announced as just "dialog": whoever is
 * listening gets no idea of what opened. The name comes from a title inside
 * `Header`, from `ariaLabel`, or from `ariaLabelledby` when the title lives
 * somewhere else — a dialog that has none of the three is not named at all,
 * and used to say so only through a dangling `aria-labelledby`, which names
 * nothing and reads the same as having declared nothing.
 *
 * The `process.env.NODE_ENV` guard is what bundlers constant-fold, so the whole
 * call — and this module — drops out of a consumer's production bundle.
 */
export default function warnUnnamedDialog(component: string, name: string): void {
  const key = `${component}:${name}`;

  if (warnedDialogs.has(key)) return;

  warnedDialogs.add(key);

  // eslint-disable-next-line no-console
  console.warn(
    `[Dynamic UI] ${component}: the "${name}" dialog has no accessible name. `
    + `Give ${component}.Header a title, or pass ariaLabel when the dialog has `
    + 'no visible one, or ariaLabelledby when the title is rendered elsewhere. '
    + 'It never appears in production builds.',
  );
}
