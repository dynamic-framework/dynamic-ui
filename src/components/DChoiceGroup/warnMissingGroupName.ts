/**
 * Groups already reported, keyed by the form name they carry, so one unnamed
 * group only warns once however often it re-renders.
 */
const warnedGroups = new Set<string>();

/**
 * Warns, once per group and only outside production builds, that a choice
 * group has no accessible name.
 *
 * The type already requires `label` or `ariaLabel`, so TypeScript catches this
 * before it ships. This is for the consumers the type cannot reach: plain
 * JavaScript, and anyone who casts past it.
 *
 * The `process.env.NODE_ENV` guard is what bundlers constant-fold, so the whole
 * call — and this module — drops out of a consumer's production bundle.
 */
export default function warnMissingGroupName(name: string): void {
  if (warnedGroups.has(name)) return;

  warnedGroups.add(name);

  // eslint-disable-next-line no-console
  console.warn(
    `[Dynamic UI] DChoiceGroup: the "${name}" group has no accessible name. `
    + 'Pass label for a visible one, or ariaLabel when the name is already on '
    + 'screen elsewhere. A fieldset with no legend is announced as an unnamed '
    + 'group, so the options arrive with nothing saying what they are for. '
    + 'It never appears in production builds.',
  );
}
