/**
 * Whether an element would give a name to whatever points `aria-labelledby`
 * at it.
 *
 * The name of the referenced element is computed like any other: its own
 * `aria-label` wins, then what it labels itself with, then its contents — text
 * and the `alt` of the images in it. A title is usually plain text, but it is
 * not the only shape one takes: `<h2 id="…" aria-label="Settings" />` and
 * `<span id="…"><img alt="Settings" /></span>` name just as well, and reading
 * only `textContent` would call both of them empty.
 *
 * It stops at that: a faithful name computation walks the whole subtree
 * resolving references and hidden nodes, which is more than a caller needs to
 * decide whether declaring `aria-labelledby` says anything at all. What it
 * must not do is answer `true` for an element that names nothing — an empty
 * wrapper, a header with only its close button — since the attribute would
 * then leave the dialog announced as unnamed with nothing to show for it.
 */
export default function givesAccessibleName(element: Element | null | undefined): boolean {
  if (!element) {
    return false;
  }

  if (element.getAttribute('aria-label')?.trim()) {
    return true;
  }

  // It names itself through another element: whether that one has content is
  // its own business, and the browser resolves it the same way.
  if (element.getAttribute('aria-labelledby')?.trim()) {
    return true;
  }

  if (element.getAttribute('alt')?.trim()) {
    return true;
  }

  if (element.textContent?.trim()) {
    return true;
  }

  return Array.from(element.querySelectorAll('[alt]'))
    .some((descendant) => descendant.getAttribute('alt')?.trim());
}
