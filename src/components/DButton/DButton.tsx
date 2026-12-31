import {
  forwardRef,
  useMemo,
  type MouseEvent,
  type ButtonHTMLAttributes,
  useCallback,
  useRef,
  useState,
  useEffect,
} from 'react';
import classNames from 'classnames';

import DIcon from '../DIcon';
import { useResponsiveProp, ResponsiveProp } from '../../hooks/useResponsiveProp';
import omitButtonOnlyProps from '../../utils/omitButtonOnlyProps';
import { useDContext } from '../../contexts';
import type {
  BaseProps,
  ButtonVariant,
  ClassMap,
  ComponentColor,
  ComponentSize,
  StaticIconProps,
} from '../interface';

interface Props
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'>,
  BaseProps,
  StaticIconProps {
  href?: string;
  target?: React.AnchorHTMLAttributes<HTMLAnchorElement>['target'];
  rel?: React.AnchorHTMLAttributes<HTMLAnchorElement>['rel'];
  color?: ComponentColor;
  size?: ComponentSize | ResponsiveProp<ComponentSize>;
  variant?: ButtonVariant;
  text?: string;
  loading?: boolean;
  loadingText?: string;
  loadingAriaLabel?: string;
}

const DButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, Props>((props, ref) => {
  const {
    color = 'primary',
    size,
    variant = 'solid',
    text,
    children,
    iconStart,
    iconStartFamilyClass,
    iconStartFamilyPrefix,
    iconStartMaterialStyle,
    iconEnd,
    iconEndFamilyClass,
    iconEndFamilyPrefix,
    iconEndMaterialStyle,
    // Deprecated and without effect here: the icons are drawn, not rendered as
    // buttons. Taken out of `rest` so they stop reaching the DOM, where React
    // warns about them and leaves attributes like `iconstartarialabel`.
    iconStartDisabled,
    iconStartAriaLabel,
    iconStartTabIndex,
    iconEndDisabled,
    iconEndAriaLabel,
    iconEndTabIndex,
    loading = false,
    loadingText,
    loadingAriaLabel,
    disabled = false,
    className,
    style,
    dataAttributes,
    onClick,
    type = 'button',
    target,
    rel,
    href,
    'aria-label': ariaLabelProp,
    ...rest
  } = props;

  const {
    icon: {
      familyClass,
      familyPrefix,
      materialStyle,
    },
  } = useDContext();

  // Responsive size resolution using useResponsiveProp
  const { responsivePropValue } = useResponsiveProp(true);
  const resolvedSize = useMemo(() => {
    if (!size) return undefined;
    if (typeof size === 'string') return size;
    return responsivePropValue(size);
  }, [responsivePropValue, size]);

  const [buttonWidth, setButtonWidth] = useState<number>();
  const buttonRef = useRef<HTMLElement>(null);

  const isDisabled = useMemo(
    () => disabled || loading,
    [disabled, loading],
  );

  const content = useMemo(
    () => children || text,
    [children, text],
  );

  const classes = useMemo<ClassMap>(() => {
    const variantClass = variant === 'solid'
      ? `btn-${color}`
      : `btn-${variant}-${color}`;

    return {
      btn: true,
      [variantClass]: true,
      [`btn-${resolvedSize}`]: !!resolvedSize,
      loading,
    };
  }, [variant, color, loading, resolvedSize]);

  const ariaLabel = useMemo(
    () => (
      loading
        ? loadingAriaLabel || ariaLabelProp || text
        : ariaLabelProp || text),
    [loading, loadingAriaLabel, text, ariaLabelProp],
  );

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
      if (disabled || loading) {
        event.preventDefault();
        return;
      }
      onClick?.(event as MouseEvent<HTMLButtonElement>);
    },
    [disabled, loading, onClick],
  );

  useEffect(() => {
    if (!loading && buttonRef.current) {
      const width = buttonRef.current.offsetWidth;
      if (width > 0) setButtonWidth(width);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, iconEnd, iconStart]);

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        ref={(node) => {
          buttonRef.current = node;
          if (typeof ref === 'function') ref(node);
          // eslint-disable-next-line max-len
          // eslint-disable-next-line no-param-reassign, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
          else if (ref) (ref as any).current = node;
        }}
        className={classNames(classes, className)}
        style={{
          ...style,
          ...(loading && buttonWidth
            ? { minWidth: `${buttonWidth}px` }
            : undefined),
        }}
        aria-label={ariaLabel}
        onClick={handleClick}
        {...dataAttributes}
        {...omitButtonOnlyProps(rest)}
        // After the spread: these are not forwarded props but the state of
        // the component itself, which already blocks the click while loading.
        // An `aria-busy={false}` from the caller would announce otherwise.
        aria-busy={loading}
        aria-disabled={isDisabled}
      >
        {loading && (
          <span className="btn-loading">
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />
            {loadingText && <span role="status">{loadingText}</span>}
          </span>
        )}

        {!loading && (
          <>
            {iconStart && (
              <DIcon
                icon={iconStart}
                familyClass={iconStartFamilyClass ?? familyClass}
                familyPrefix={iconStartFamilyPrefix ?? familyPrefix}
                materialStyle={iconStartMaterialStyle ?? materialStyle}
              />
            )}
            {content}
            {iconEnd && (
              <DIcon
                icon={iconEnd}
                familyClass={iconEndFamilyClass ?? familyClass}
                familyPrefix={iconEndFamilyPrefix ?? familyPrefix}
                materialStyle={iconEndMaterialStyle ?? materialStyle}
              />
            )}
          </>
        )}
      </a>
    );
  }

  return (
    <button
      ref={(node) => {
        buttonRef.current = node;
        if (typeof ref === 'function') ref(node);
        // eslint-disable-next-line max-len
        // eslint-disable-next-line no-param-reassign, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access
        else if (ref) (ref as any).current = node;
      }}
      // eslint-disable-next-line react/button-has-type
      type={type}
      className={classNames(classes, className)}
      style={{
        ...style,
        ...(loading && buttonWidth
          ? { minWidth: `${buttonWidth}px` }
          : undefined),
      }}
      disabled={isDisabled}
      aria-label={ariaLabel}
      aria-busy={loading}
      aria-disabled={isDisabled}
      onClick={handleClick}
      {...dataAttributes}
      {...rest}
    >
      {loading && (
        <span className="btn-loading">
          <span
            className="spinner-border spinner-border-sm"
            aria-hidden="true"
          />
          {loadingText && <span role="status">{loadingText}</span>}
        </span>
      )}

      {!loading && (
        <>
          {iconStart && (
            <DIcon
              icon={iconStart}
              familyClass={iconStartFamilyClass ?? familyClass}
              familyPrefix={iconStartFamilyPrefix ?? familyPrefix}
              materialStyle={iconStartMaterialStyle ?? materialStyle}
            />
          )}
          {content}
          {iconEnd && (
            <DIcon
              icon={iconEnd}
              familyClass={iconEndFamilyClass ?? familyClass}
              familyPrefix={iconEndFamilyPrefix ?? familyPrefix}
              materialStyle={iconEndMaterialStyle ?? materialStyle}
            />
          )}
        </>
      )}
    </button>
  );
});

DButton.displayName = 'DButton';

export default DButton;
