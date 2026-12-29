import { forwardRef } from 'react';

import type { ComponentProps, Ref } from 'react';
import { BaseProps } from '../../interface';
import DInput from '../../DInput';
import { useDContext } from '../../../contexts';

type Props =
& BaseProps
& {
  value?: string;
  onClick?: () => void;
  inputLabel?: string;
  validIcon?: string;
  invalidIcon?: string;
  /**
   * Id for the field. It travels under its own name because `react-datepicker`
   * clones this element and writes its `id` on it, so an `id` prop would be
   * overwritten before reaching the input.
   */
  inputId?: string;
} & Omit<
ComponentProps<typeof DInput>,
| 'type'
| 'onIconEndClick'
| 'value'
>;

function DDatePickerInput(
  {
    value,
    onClick,
    id,
    inputId,
    iconEnd,
    className,
    style,
    inputLabel,
    readOnly: ignored,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    'aria-labelledby': ariaLabelledBy,
    'aria-required': ariaRequired,
    ...props
  }: Props,
  ref: Ref<HTMLInputElement>,
) {
  const { iconMap: { calendar } } = useDContext();

  // `react-datepicker` clones this element and writes `id` and the four
  // `aria-*` on it even when they are `undefined`, which erases what `DInput`
  // computes from `hint` and `invalid`. Only the ones it really set are
  // forwarded, and `inputId` wins over the `id` it injects.
  return (
    <DInput
      ref={ref}
      onClick={onClick}
      readOnly
      type="text"
      id={inputId ?? id}
      value={value}
      onIconEndClick={onClick}
      iconEnd={iconEnd || calendar}
      className={className}
      style={style}
      label={inputLabel}
      {...props}
      {...(ariaDescribedBy !== undefined && { 'aria-describedby': ariaDescribedBy })}
      {...(ariaInvalid !== undefined && { 'aria-invalid': ariaInvalid })}
      {...(ariaLabelledBy !== undefined && { 'aria-labelledby': ariaLabelledBy })}
      {...(ariaRequired !== undefined && { 'aria-required': ariaRequired })}
    />
  );
}

const ForwardedDDatePickerInput = forwardRef(DDatePickerInput);
ForwardedDDatePickerInput.displayName = 'DDatePickerInput';
export default ForwardedDDatePickerInput;
