import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

/**
 * The attributes of `ButtonHTMLAttributes` that only mean something on a
 * `<button>`. An `<a>` ignores most of them, and reads `type` as something
 * else entirely (the media type of the linked resource).
 */
const BUTTON_ONLY_ATTRIBUTES = new Set([
  'disabled',
  'form',
  'formAction',
  'formEncType',
  'formMethod',
  'formNoValidate',
  'formTarget',
  'name',
  'popoverTarget',
  'popoverTargetAction',
  'type',
  'value',
]);

/**
 * The props a component collects for a `<button>`: its typed attributes plus
 * the `data-*` ones, which are not part of `ButtonHTMLAttributes` but do
 * reach the DOM.
 */
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  [dataAttribute: `data-${string}`]: unknown;
};

/**
 * Keeps, from the props collected for a `<button>`, the ones an `<a>` can
 * take: the global attributes, the `aria-*` and `data-*` ones and the event
 * handlers travel; the button-only attributes stay behind.
 *
 * A component that renders either element (`DButton`, `DButtonIcon`) types its
 * props as a button's, which is what it renders without `href`. The handlers
 * in them are therefore typed for `HTMLButtonElement` while the events an
 * anchor fires have the same shape, hence the cast.
 */
export default function omitButtonOnlyProps(
  props: ButtonProps,
): AnchorHTMLAttributes<HTMLAnchorElement> {
  const anchorProps: Record<string, unknown> = {};

  Object.entries(props).forEach(([key, value]) => {
    if (!BUTTON_ONLY_ATTRIBUTES.has(key)) {
      anchorProps[key] = value;
    }
  });

  return anchorProps as AnchorHTMLAttributes<HTMLAnchorElement>;
}
