/** Names already reported, so each group warns once. */
const warnedGroups = new Set<string>();

/** For the callers the type cannot reach. The caller guards it with `NODE_ENV`. */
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
