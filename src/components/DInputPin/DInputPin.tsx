/* eslint-disable no-return-assign */
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import classNames from 'classnames';

import type {
  ClipboardEvent,
  FormEvent,
  KeyboardEvent,
  ReactNode,
  WheelEvent,
} from 'react';

import DFormLabel from '../internal/DFormLabel';
import hasLabelContent from '../../utils/hasLabelContent';

import type {
  BaseProps,
  FamilyIconProps,
  PinInputMode,
  PinInputType,
} from '../interface';

type Props =
& BaseProps
& FamilyIconProps
& {
  /**
   * Id of the group. Each character input derives its own id from it, as
   * `${id}PinIndex${index}`, and the label points at the first one. Generated
   * when it is not given, so two instances never share an id.
   */
  id?: string;
  /**
   * Visible label of the group. Each character input carries its own
   * `aria-label`, so this never acts as the accessible name and a non-text
   * label does not warn here the way it does on the other inputs.
   */
  label?: ReactNode;
  placeholder?: string;
  type?: PinInputType;
  disabled?: boolean;
  readOnly?: boolean;
  loading?: boolean;
  secret?: boolean;
  characters?: number;
  innerInputMode?: PinInputMode;
  hint?: string;
  invalid?: boolean;
  valid?: boolean;
  onChange?: (value: string) => void;
  /**
   * Accessible name given to every character input, suffixed with its position
   * — "Pin character number 2 of 4". Each input is named on its own, which is
   * why `label` never acts as the accessible name here.
   *
   * The suffix is written in English, so another language needs
   * `inputAriaLabel`, which builds the whole phrase.
   */
  'aria-label'?: string;
  /**
   * Builds the accessible name of each character input from its 1-based
   * position and the total, e.g. `(index, total) => t('pin.character',
   * { index, total })`. It takes precedence over `aria-label`, whose phrase
   * has a fixed word order that not every language shares.
   */
  inputAriaLabel?: (index: number, total: number) => string;
};

export default function DInputPin(
  {
    id: idProp,
    label = '',
    placeholder,
    type = 'text',
    disabled = false,
    readOnly = false,
    loading = false,
    secret = false,
    characters = 4,
    innerInputMode = 'text',
    hint,
    invalid = false,
    valid = false,
    className,
    style,
    dataAttributes,
    onChange,
    'aria-label': ariaLabel = 'Pin character number',
    inputAriaLabel,
  }: Props,
) {
  const innerId = useId();
  const id = useMemo(() => idProp || innerId, [idProp, innerId]);
  // Every character input is identified from the group's own id, so two groups
  // on the same page never share one and each label points at its own field.
  const characterId = useCallback((index: number) => `${id}PinIndex${index}`, [id]);
  const [pattern, setPattern] = useState<string>('');
  const [activeInput, setActiveInput] = useState(Array.from<string>({ length: characters }).fill(''));
  const isInputNum = useMemo(() => type === 'number' || type === 'tel', [type]);

  useEffect(() => {
    setPattern(type === 'number' ? '[0-9]+' : '^[a-zA-Z0-9]+$');
  }, [type]);

  const handleOTPChange = useCallback((otp: Array<string>) => {
    const otpValue = otp.join('');
    onChange?.(otpValue);
  }, [onChange]);

  useEffect(() => {
    handleOTPChange(activeInput);
  }, [activeInput, handleOTPChange]);

  // `readOnly` needs a guard in every handler, not just the attribute on the
  // inputs: the attribute stops the browser from editing the field, but these
  // handlers write the value in state themselves. Backspace and plain focus
  // would go on clearing a character that the user cannot type back.
  const handlePaste = useCallback((event: ClipboardEvent<HTMLInputElement>) => {
    if (readOnly) {
      return;
    }

    event.preventDefault();
    const pastedData = event.clipboardData.getData('text/plain');
    const cleanData = isInputNum ? pastedData.replace(/[^0-9]/gmi, '') : pastedData;
    const newInput = Array.from<string>({ length: characters }).map((_, index) => cleanData[index] || '');
    setActiveInput(newInput);
    event.currentTarget.blur();
  }, [characters, isInputNum, readOnly]);

  const nextInput = useCallback((
    event: FormEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (readOnly) {
      return;
    }

    const regex = new RegExp(pattern);
    const input = event.currentTarget;
    if (!regex.test(input.value)) {
      input.value = '';
    }

    if (input.value !== '') {
      setActiveInput((prev) => {
        const newValue = [...prev];
        newValue[index] = input.value;
        return newValue;
      });
      if (input.nextSibling) {
        (input.nextSibling as HTMLElement)?.focus();
      } else {
        input.blur();
      }
    }
  }, [pattern, readOnly]);

  const prevInput = useCallback((
    { key, currentTarget }: KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (readOnly) {
      return;
    }

    if (key === 'Backspace') {
      const { value } = currentTarget;
      setActiveInput((prev) => {
        const newVal = [...prev];
        newVal[index] = '';
        return newVal;
      });
      if (currentTarget.previousSibling && value === '') {
        (currentTarget.previousSibling as HTMLElement)?.focus();
      } else {
        currentTarget.blur();
        currentTarget.focus();
      }
    }
  }, [readOnly]);

  const focusInput = useCallback((
    index: number,
  ) => {
    if (readOnly) {
      return;
    }

    setActiveInput((prev) => {
      const newVal = [...prev];
      newVal[index] = '';
      return newVal;
    });
  }, [readOnly]);

  const wheelInput = useCallback((event: WheelEvent<HTMLInputElement>) => {
    event.currentTarget.blur();
  }, []);

  return (
    <div
      className={classNames('d-input-pin', className)}
      style={style}
      {...dataAttributes}
    >
      {hasLabelContent(label) && (
        <DFormLabel htmlFor={characterId(0)}>
          {label}
        </DFormLabel>
      )}
      <div
        className="d-input-pin-group"
        id={id}
        {...loading && { 'aria-busy': true }}
      >
        {Array.from({ length: characters }).map((_, index) => (
          <input
            className={classNames({
              'form-control': true,
              'is-invalid': invalid,
              'is-valid': valid,
            })}
            value={activeInput[index]}
            type={secret ? 'password' : type}
            aria-label={inputAriaLabel
              ? inputAriaLabel(index + 1, characters)
              : `${ariaLabel} ${index + 1} of ${characters}`}
            inputMode={innerInputMode}
            id={characterId(index)}
            name={`pin-${index}`}
            maxLength={1}
            onInput={(event) => nextInput(event, index)}
            onKeyDown={(event) => prevInput(event, index)}
            onFocus={() => focusInput(index)}
            onWheel={wheelInput}
            onClick={(event) => event.preventDefault()}
            onPaste={(event) => handlePaste(event)}
            autoComplete="off"
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            required
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            {...type === 'number' && (
              { min: 0, max: 9 }
            )}
          />
        ))}
        {loading && (
          <div className="input-group-text">
            <span
              className="spinner-border spinner-border-sm"
              role="status"
              aria-hidden="true"
            >
              <span className="visually-hidden">Loading...</span>
            </span>
          </div>
        )}
      </div>
      {hint && (
        <div
          className="form-text"
          id={`${id}Hint`}
        >
          {hint}
        </div>
      )}
    </div>
  );
}
