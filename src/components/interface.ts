import type { ComponentType, CSSProperties, SVGProps } from 'react';

export type ClassMap = { [className: string]: boolean };
export type CustomStyles = Record<string, string | undefined> | undefined;
export type InputState = 'focus-visible' | 'hover' | 'active' | 'disabled';
export type FormControlLayoutDirection = 'horizontal' | 'vertical';
export type NavegableProps = {
  href: string,
  target?: string,
  'aria-current'?: string,
};

export type ComponentSize = 'sm' | 'lg';
/**
 * How a message is exposed to assistive technology: `alert` interrupts the
 * screen reader (critical errors), `status` is announced without interrupting
 * (non-critical dynamic messages) and `none` is not a live region (static
 * content already on screen).
 */
export type LiveRegionRole = 'alert' | 'status' | 'none';
export type BreakpointSize = 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
export type AvatarSize = 'xs' | 'sm' | 'lg' | 'xl' | 'xxl';

export type DataAttributes = Record<`data-${string}`, string | number | undefined | null | boolean>;

export type BaseProps = {
  style?: CSSProperties;
  className?: string;
  dataAttributes?: DataAttributes;
};

export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;
export type IconValue = string | IconComponent;

export type FamilyIconProps = {
  iconFamilyClass?: string;
  iconFamilyPrefix?: string;
  iconMaterialStyle?: boolean;
};
export type StartIconProps = {
  iconStart?: IconValue;
  iconStartDisabled?: boolean;
  iconStartFamilyClass?: string;
  iconStartFamilyPrefix?: string;
  iconStartAriaLabel?: string;
  iconStartTabIndex?: number;
  iconStartMaterialStyle?: boolean;
};
export type EndIconProps = {
  iconEnd?: IconValue;
  iconEndDisabled?: boolean;
  iconEndFamilyClass?: string;
  iconEndFamilyPrefix?: string;
  iconEndAriaLabel?: string;
  iconEndTabIndex?: number;
  iconEndMaterialStyle?: boolean;
};

/**
 * Keys of `StartIconProps` and `EndIconProps` that configure the button the
 * icon is rendered as.
 */
type IconButtonOnlyKey =
  | 'iconStartDisabled'
  | 'iconStartAriaLabel'
  | 'iconStartTabIndex'
  | 'iconEndDisabled'
  | 'iconEndAriaLabel'
  | 'iconEndTabIndex';

/**
 * The icon props of a component that draws its icons instead of rendering
 * them as buttons — `DButton`, `DListGroup.Item`.
 *
 * `DInput`, `DSelect` and `DInputPhone` render the icon with `DButtonIcon`,
 * and the six keys above configure that button. Where there is no button they
 * have nothing to configure, so they are deprecated instead of removed: code
 * that passes them today keeps compiling and the editor flags it. The
 * components drop them rather than letting them reach the DOM.
 */
export type StaticIconProps =
& Omit<StartIconProps, IconButtonOnlyKey>
& Omit<EndIconProps, IconButtonOnlyKey>
& {
  /**
   * @deprecated No effect: the icon is drawn, not rendered as a button, so
   * there is nothing to disable. It will be removed in the next major version.
   */
  iconStartDisabled?: boolean;
  /**
   * @deprecated No effect: the icon is decorative here and takes no accessible
   * name of its own. It will be removed in the next major version.
   */
  iconStartAriaLabel?: string;
  /**
   * @deprecated No effect: the icon is not focusable here. It will be removed
   * in the next major version.
   */
  iconStartTabIndex?: number;
  /**
   * @deprecated No effect: the icon is drawn, not rendered as a button, so
   * there is nothing to disable. It will be removed in the next major version.
   */
  iconEndDisabled?: boolean;
  /**
   * @deprecated No effect: the icon is decorative here and takes no accessible
   * name of its own. It will be removed in the next major version.
   */
  iconEndAriaLabel?: string;
  /**
   * @deprecated No effect: the icon is not focusable here. It will be removed
   * in the next major version.
   */
  iconEndTabIndex?: number;
};

export type ComponentColor = string;
export type ComponentStateColor = 'success' | 'danger' | 'warning' | 'info';
export type AlertThemeIconMap = {
  [state in ComponentStateColor]: string;
};

export type ButtonVariant = 'solid' | 'outline' | 'link' | 'soft';
export type ButtonType = 'submit' | 'reset' | 'button';

export type InputCheckType = 'checkbox' | 'radio';

export type PinInputMode = 'numeric' | 'text' | 'tel';
export type PinInputType = 'number' | 'text' | 'tel';

export type ModalSize = 'sm' | 'lg' | 'xl';
export type ModalFullScreenFrom = 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

export type OffcanvasPositionToggleFrom = 'top' | 'bottom' | 'start' | 'end';
