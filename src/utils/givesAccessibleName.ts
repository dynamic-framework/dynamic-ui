/** Attributes that name an element, and with it the ancestor that contains it. */
export const NAMING_ATTRIBUTES = ['aria-label', 'alt', 'title'];
const NAMING_DESCENDANT = NAMING_ATTRIBUTES.map((attribute) => `[${attribute}]`).join(', ');

function hasNamingAttribute(element: Element): boolean {
  return NAMING_ATTRIBUTES.some((attribute) => !!element.getAttribute(attribute)?.trim());
}

/**
 * Whether an element would give a name to whatever points `aria-labelledby`
 * at it.
 *
 * Its own `aria-label` wins, and what is left is the name built from its
 * contents: the text, and the name each descendant brings — the `alt` of an
 * image, the `aria-label` of a wrapped title, a native `title`. A title is
 * usually plain text, but it is not the only shape one takes:
 * `<h2 id="…" aria-label="Settings" />`
 * and `<span id="…"><img alt="Settings" /></span>` name just as well, and
 * reading only `textContent` would call both of them empty.
 *
 * An `aria-labelledby` of its own is not an answer: a name computation that is
 * already following an `aria-labelledby` does not follow another one from
 * where it lands, so an empty element that points elsewhere names nothing.
 *
 * It stops there. A faithful computation also drops hidden content and walks
 * the whole subtree, which is more than a caller needs to decide whether
 * declaring `aria-labelledby` says anything at all. What it must not do is
 * answer `true` for an element that names nothing — an empty wrapper, a header
 * with only its close button — since the attribute would then leave the dialog
 * announced as unnamed with nothing to show for it.
 */
export default function givesAccessibleName(element: Element | null | undefined): boolean {
  if (!element) {
    return false;
  }

  if (hasNamingAttribute(element)) {
    return true;
  }

  if (element.textContent?.trim()) {
    return true;
  }

  return Array.from(element.querySelectorAll(NAMING_DESCENDANT))
    .some(hasNamingAttribute);
}
