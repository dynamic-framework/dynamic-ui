import { forwardRef } from 'react';

import type {
  ForwardedRef,
  ComponentPropsWithoutRef,
} from 'react';

import DInput from '../DInput';
import useInputCurrency from '../../hooks/useInputCurrency';
import { useDContext } from '../../contexts';

import type { Merge } from '../../types';
import { useDisableInputWheel } from '../../hooks';

type NonDInputProps = {
  /**
   * The amount shown. Leave it out to use the component uncontrolled: what is
   * typed is kept and `onChange` reports every change. Once it is given the
   * component is controlled from then on, so setting it back to `undefined`
   * empties the field.
   */
  value?: number;
  minValue?: number;
  maxValue?: number;
  /**
   * When `true` (default) a value outside `minValue`/`maxValue` is brought
   * into range on mount, when it changes and on blur, and `onChange` receives
   * the clamped number. When `false` the entered value is kept and the input
   * is marked invalid while it is out of range, unless `invalid` is set.
   */
  clamp?: boolean;
  currencyCode?: string;
  onChange?: (value?: number) => void;
};

type Props = Merge<Omit<ComponentPropsWithoutRef<typeof DInput>, 'value' | 'type' | 'onChange'>, NonDInputProps>;

function DInputCurrency(
  {
    value,
    minValue,
    maxValue,
    clamp = true,
    currencyCode,
    onFocus,
    onBlur,
    onChange,
    invalid: invalidProp,
    valid: validProp,
    ...props
  }: Props,
  ref: ForwardedRef<HTMLInputElement>,
) {
  const { currency: currencyOptions } = useDContext();
  const {
    handleOnWheel,
  } = useDisableInputWheel(ref);
  const {
    inputRef,
    innerValue,
    innerType,
    isOverMax,
    isUnderMin,
    handleOnFocus,
    handleOnChange,
    handleOnBlur,
  } = useInputCurrency(
    currencyOptions,
    value,
    onFocus,
    onChange,
    onBlur,
    ref,
    minValue,
    maxValue,
    clamp,
  );

  const outOfRange = !clamp && (isOverMax || isUnderMin);

  // One validation state: an explicit `invalid` wins; otherwise an
  // out-of-range value is invalid and can't also be shown as valid.
  const invalid = invalidProp ?? outOfRange;
  const valid = invalid ? false : validProp;

  return (
    <DInput
      ref={inputRef}
      value={innerValue}
      onChange={handleOnChange}
      inputMode="decimal"
      type={innerType}
      onFocus={handleOnFocus}
      onBlur={handleOnBlur}
      onWheel={handleOnWheel}
      invalid={invalid}
      valid={valid}
      inputStart={(
        <span
          slot="input-start"
          className="d-input-currency-symbol"
        >
          {currencyCode || currencyOptions.symbol}
        </span>
      )}
      {...props}
    />
  );
}

const ForwardedDInputCurrency = forwardRef<HTMLInputElement, Props>(DInputCurrency);
ForwardedDInputCurrency.displayName = 'DInputCurrency';
export default ForwardedDInputCurrency;
