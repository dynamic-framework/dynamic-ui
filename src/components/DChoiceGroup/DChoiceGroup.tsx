import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import classNames from 'classnames';

import type { ReactNode } from 'react';

import useControlledState from '../../hooks/useControlledState';
import warnMissingGroupName from './warnMissingGroupName';
import { useResponsiveProp } from '../../hooks/useResponsiveProp';

import type { ResponsiveProp } from '../../hooks/useResponsiveProp';
import type { BaseProps, ComponentColor, ComponentSize } from '../interface';

export type DChoiceGroupOption = {
  /** Submitted as the control's value, and what identifies the option. */
  value: string;
  /** What the reader sees. Text, or anything that fits on one line. */
  label: ReactNode;
  /**
   * Not pickable — and, like any disabled control, not *successful*: the
   * browser leaves it out of the submitted form even when it is the checked
   * one. A disabled radio does not even stay checked, because picking another
   * option in the group unchecks it.
   *
   * To lock a value that still has to reach the server, disable the OTHER
   * options and leave the chosen one enabled. See the `Disabled` story.
   */
  disabled?: boolean;
};

type CommonProps = BaseProps & {
  options: DChoiceGroupOption[];
  /**
   * Shared by every input, which is what makes a set of radios one group.
   *
   * Generated when omitted. Pass it when the form is submitted natively and
   * the server expects a particular field name.
   */
  name?: string;
  /** Help text under the options. Announced with the group. */
  hint?: string;
  size?: ComponentSize | ResponsiveProp<ComponentSize>;
  color?: ComponentColor;
  /**
   * Disables the whole group. Individual options have their own `disabled`.
   *
   * It renders a disabled `<fieldset>`, so nothing inside is submitted either
   * — a group locked this way does not reach the server.
   */
  disabled?: boolean;
  invalid?: boolean;
  /**
   * At least one option has to be chosen for the form to submit.
   *
   * Radios get this natively. Checkboxes cannot: `required` on a checkbox
   * means *that* box must be ticked, so putting it on each one would demand
   * all of them. A multi-select group enforces it through the constraint
   * validation API instead, on the first option that can take it — the form
   * blocks and the browser reports `requiredMessage`.
   */
  required?: boolean;
  /**
   * What the browser says when a required multi-select group is left empty.
   *
   * Only reaches the screen in that case; a required radio group uses the
   * browser's own wording for a missing selection.
   */
  requiredMessage?: string;
  /** Put the layout here: a grid, a single scrolling row, a wrapping row. */
  optionsClassName?: string;
  /** Applied to every option. */
  optionClassName?: string;
};

/* One of the two is required: without a name, the fieldset is announced as an unnamed group. */
type NamingProps =
  | {
    /** A visible name for the group. Also becomes its accessible name. */
    label: string;
    /** Redundant when `label` is there: the visible name wins. */
    ariaLabel?: string;
  }
  | {
    label?: undefined;
    /** Names the group when there is no visible `label`. */
    ariaLabel: string;
  };

type SingleProps = {
  /** One option at a time: the inputs are radios. */
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
};

type MultipleProps = {
  /** Any number of options: the inputs are checkboxes. */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
};

export type Props = CommonProps & NamingProps & (SingleProps | MultipleProps);

/**
 * A group of options that reads as a row of buttons and behaves as a set of
 * radios — or of checkboxes, with `multiple`.
 *
 * ## Why it is not built out of buttons
 *
 * Looking like a button and being one are different things. Each option here
 * is a `<label>` bound to an `<input>`: the browser gives arrow-key movement
 * across a radio group, the checked state, the form value, and the announced
 * role, none of which a `<button>` has. The label is only what gets painted.
 *
 * The markup carries no button class for the same reason. What it does borrow
 * is the button *tokens*: spacing, radius, the focus ring, and the resting
 * state of each option, which is the soft variant of the group's colour — so
 * buttons and choices stay in the same family without the choice pretending
 * to be one.
 *
 * The selected state is the exception: it comes from a darker step of the
 * colour's own scale rather than from the solid button variant, because that
 * variant left three of the eight theme colours with a selection you could
 * not see. See the stylesheet.
 *
 * ## Naming the group is not optional
 *
 * `label` or `ariaLabel` — the type requires one, because there is no third
 * way in. Without either, the group is a `<fieldset>` with no `<legend>`,
 * which assistive technology announces as a group of nothing in particular.
 * The props table below cannot show a requirement that spans two props, so it
 * is written here instead.
 *
 * ## Layout is the consumer's
 *
 * A wrapping row, a three-column grid and a single scrolling line are the same
 * control with different composition. `optionsClassName` is where that goes —
 * the component does not try to own it.
 */
export default function DChoiceGroup(
  {
    options,
    name: nameProp,
    label,
    ariaLabel,
    hint,
    size,
    color = 'primary',
    disabled = false,
    invalid = false,
    required = false,
    requiredMessage = 'Select at least one option.',
    multiple,
    value,
    defaultValue,
    onChange,
    className,
    optionsClassName,
    optionClassName,
    style,
    dataAttributes,
  }: Props,
) {
  const reactId = useId();
  const name = nameProp ?? reactId;
  const hintId = `${reactId}Hint`;

  /* The type requires one of the two. This is for the callers it cannot see. */
  if (process.env.NODE_ENV !== 'production' && !label && !ariaLabel) {
    warnMissingGroupName(name);
  }

  /* The state is always an array; only `value` and `onChange` tell the two modes apart. */
  const selected = useMemo<string[]>(() => {
    if (value === undefined) return [];
    return Array.isArray(value) ? value : [value];
  }, [value]);

  const initial = useMemo<string[]>(() => {
    const seed = onChange === undefined && value !== undefined ? value : defaultValue;
    if (seed === undefined) return [];
    return Array.isArray(seed) ? seed : [seed];
  }, [defaultValue, onChange, value]);

  const [current, setCurrent] = useControlledState<string[]>(
    value === undefined ? undefined : selected,
    value !== undefined && onChange !== undefined,
    initial,
  );

  const emit = useCallback((next: string[]) => {
    setCurrent(next);
    if (!onChange) return;
    if (multiple) {
      (onChange as MultipleProps['onChange'])?.(next);
      return;
    }
    (onChange as SingleProps['onChange'])?.(next[0] ?? '');
  }, [multiple, onChange, setCurrent]);

  const handleChange = useCallback((optionValue: string) => () => {
    if (!multiple) {
      emit([optionValue]);
      return;
    }
    emit(current.includes(optionValue)
      ? current.filter((item) => item !== optionValue)
      : [...current, optionValue]);
  }, [current, emit, multiple]);

  /* A native reset restores the inputs without firing `change`, so the state has to follow it. */
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  const [, resyncDom] = useReducer((tick: number) => tick + 1, 0);

  /* Read inside the listener, which is subscribed once. */
  const reset = useRef({
    current, initial, isControlled: value !== undefined && onChange !== undefined, emit,
  });
  reset.current = {
    current, initial, isControlled: value !== undefined && onChange !== undefined, emit,
  };

  useEffect(() => {
    const form = fieldsetRef.current?.form;
    if (!form) return undefined;

    /* Cleared on unmount, so `onChange` never fires for a group that is gone. */
    const pending = new Set<number>();

    const handleReset = (event: Event) => {
      /* A task and not a microtask: on a user click, microtasks run before the browser restores. */
      const timer = window.setTimeout(() => {
        pending.delete(timer);
        if (event.defaultPrevented) return;
        const state = reset.current;

        /* Controlled: re-render to write the value back over what the browser restored. */
        if (state.isControlled) {
          resyncDom();
          return;
        }

        const same = state.initial.length === state.current.length
          && state.initial.every((item) => state.current.includes(item));
        if (same) {
          resyncDom();
          return;
        }

        /* Uncontrolled: back to `defaultValue`, and say so. */
        state.emit(state.initial);
      });

      pending.add(timer);
    };

    form.addEventListener('reset', handleReset);
    return () => {
      form.removeEventListener('reset', handleReset);
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  /* HTML has no "at least one" for checkboxes: the first enabled option carries the constraint. */
  const constraintRef = useRef<HTMLInputElement>(null);
  const constraintIndex = useMemo(() => (
    options.findIndex((option) => !option.disabled)
  ), [options]);

  /* Changes when the constraint moves to another input, and the effect has to follow it. */
  const constraintKey = options[constraintIndex]?.value;

  /* Counted over the rendered options: a value with no enabled option is not a selection. */
  const selectedCount = useMemo(() => (
    options.reduce((total, option) => (
      !option.disabled && current.includes(option.value) ? total + 1 : total
    ), 0)
  ), [current, options]);

  useEffect(() => {
    const input = constraintRef.current;
    if (!input) return undefined;

    input.setCustomValidity(
      !multiple || !required || disabled || selectedCount
        ? ''
        : (requiredMessage || 'Select at least one option.'),
    );

    /* Clears the error on the input this pass captured, which may no longer hold the ref. */
    return () => { input.setCustomValidity(''); };
  }, [constraintKey, disabled, multiple, required, requiredMessage, selectedCount]);

  /* Listens to the viewport only when `size` is responsive. */
  const { responsivePropValue } = useResponsiveProp(typeof size === 'object');
  const resolvedSize = useMemo(() => {
    if (!size) return undefined;
    return typeof size === 'string' ? size : responsivePropValue(size);
  }, [responsivePropValue, size]);

  return (
    <fieldset
      ref={fieldsetRef}
      className={classNames(
        'd-choice-group',
        `d-choice-group-${color}`,
        // No size, or a responsive one no breakpoint claims, means the regular
        // size — which is the base class on its own, with nothing added.
        { [`d-choice-group-${resolvedSize}`]: !!resolvedSize },
        className,
      )}
      style={style}
      disabled={disabled}
      {...!label && ariaLabel && { 'aria-label': ariaLabel }}
      {...hint && { 'aria-describedby': hintId }}
      {...invalid && { 'data-invalid': '' }}
      {...dataAttributes}
    >
      {label && <legend className="d-choice-group-label">{label}</legend>}

      <div className={classNames('d-choice-group-options', optionsClassName)}>
        {options.map((option, index) => {
          const id = `${reactId}-${option.value}`;
          return (
            /* Nested so that focusing the clipped input scrolls to its own option. */
            <label
              key={option.value}
              className={classNames('d-choice', optionClassName)}
              htmlFor={id}
            >
              <input
                ref={index === constraintIndex ? constraintRef : undefined}
                className="d-choice-input"
                id={id}
                type={multiple ? 'checkbox' : 'radio'}
                name={name}
                value={option.value}
                checked={current.includes(option.value)}
                disabled={option.disabled}
                /* Radios only: on a checkbox it would demand that box in particular. */
                required={required && !multiple}
                onChange={handleChange(option.value)}
                {...invalid && { 'aria-invalid': true }}
              />
              {option.label}
            </label>
          );
        })}
      </div>

      {hint && <span className="d-choice-group-hint" id={hintId}>{hint}</span>}
    </fieldset>
  );
}
