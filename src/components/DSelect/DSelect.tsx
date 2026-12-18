import Select from 'react-select';
import { useCallback, useId, useMemo } from 'react';
import type { ReactNode } from 'react';
import classNames from 'classnames';
import type { Props as SelectProps, GroupBase } from 'react-select';
import DIcon from '../DIcon';
import DSelectOptionCheck from './components/DSelectOptionCheck';
import DSelectOptionIcon from './components/DSelectOptionIcon';
import DSelectSingleValueIconText from './components/DSelectSingleValueIconText';
import DSelectDropdownIndicator from './components/DSelectDropdownIndicator';
import DSelectClearIndicator from './components/DSelectClearIndicator';
import DSelectMultiValueRemove from './components/DSelectMultiValueRemove';
import DSelectLoadingIndicator from './components/DSelectLoadingIndicator';
import DSelectOptionEmoji from './components/DSelectOptionEmoji';
import DSelectSingleValueEmoji from './components/DSelectSingleValueEmoji';
import DSelectSingleValueEmojiText from './components/DSelectSingleValueEmojiText';
import DSelectPlaceholder from './components/DSelectPlaceholder';
import createAriaGuidance from './createAriaGuidance';

import DFormLabel from '../internal/DFormLabel';
import hasLabelContent from '../../utils/hasLabelContent';
import isTextLabel from '../../utils/isTextLabel';
import warnLabelUsage from '../../utils/warnLabelUsage';

import type {
  BaseProps,
  EndIconProps,
  FamilyIconProps,
  StartIconProps,
} from '../interface';

type Props<Option, IsMulti extends boolean, Group extends GroupBase<Option>> =
& BaseProps
& FamilyIconProps
& StartIconProps
& EndIconProps
& Omit<
SelectProps<Option, IsMulti, Group>,
| 'isDisabled'
| 'isClearable'
| 'isLoading'
| 'isRtl'
| 'isSearchable'
| 'isMulti'
> & {
  /**
   * The label of the control. Any node is accepted, so it can carry a link, an
   * info trigger or other markup.
   *
   * Text doubles as the control's accessible name. A richer label does not, so
   * pass `ariaLabel`, or `aria-labelledby` pointing at a text element, alongside
   * it; a development-only warning says so when both are missing. A rich label
   * also does not fit `floatingLabel`, whose layout animates a single line of
   * text.
   */
  label?: ReactNode;
  /**
   * Accessible name of the control. It outranks the `label` in the accessible
   * name computation, so use it to name a control with a non-text label or to
   * replace the name a text label gives.
   *
   * Without a `label` or an `aria-labelledby` it falls back to a generic
   * string, so an unlabelled select is never nameless. With either there is no
   * fallback: a generic `aria-label` would override the label and make every
   * select announce the same name.
   */
  ariaLabel?: string;
  hint?: string;
  invalid?: boolean;
  valid?: boolean;
  /**
   * Sizes the menu to its widest option (`width: max-content`) instead of to
   * the control, so a long option is not wrapped over several lines. The
   * control's width stays as the minimum.
   */
  menuWithMaxContent?: boolean;
  floatingLabel?: boolean;
  onIconStartClick?: (value?: SelectProps<Option, IsMulti, Group>['defaultValue']) => void;
  onIconEndClick?: (value?: SelectProps<Option, IsMulti, Group>['defaultValue']) => void;
  disabled?: SelectProps<Option, IsMulti, Group>['isDisabled'];
  clearable?: SelectProps<Option, IsMulti, Group>['isClearable'];
  loading?: SelectProps<Option, IsMulti, Group>['isLoading'];
  rtl?: SelectProps<Option, IsMulti, Group>['isRtl'];
  searchable?: SelectProps<Option, IsMulti, Group>['isSearchable'];
  multi?: SelectProps<Option, IsMulti, Group>['isMulti'];
};

function DSelect<
  Option = unknown,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>,
>(
  {
    id: idProp,
    inputId: inputIdProp,
    className,
    style,
    label,
    hint,
    iconFamilyClass,
    iconFamilyPrefix,
    iconStart,
    iconStartFamilyClass,
    iconStartFamilyPrefix,
    iconStartAriaLabel,
    iconStartTabIndex,
    iconEnd,
    iconEndFamilyClass,
    iconEndFamilyPrefix,
    iconEndAriaLabel,
    iconEndTabIndex,
    invalid,
    valid,
    menuWithMaxContent = false,
    disabled,
    clearable,
    loading,
    floatingLabel = false,
    rtl,
    searchable,
    multi,
    components,
    defaultValue,
    placeholder,
    onIconStartClick,
    onIconEndClick,
    dataAttributes,
    ariaLabel,
    ariaLiveMessages,
    ...props
  }: Props<Option, IsMulti, Group>,
) {
  const innerId = useId();
  const id = useMemo(() => idProp || innerId, [idProp, innerId]);
  // The `<label>` must point at the element react-select renders the input
  // with, so an explicit `inputId` wins over `id` for both.
  const inputId = inputIdProp || id;

  // A text label or `aria-labelledby` names the control without going through
  // `aria-label`, which is all react-select's focus announcement reads, so it
  // is handed those names explicitly. Messages passed by the consumer still
  // take precedence.
  const textLabel = hasLabelContent(label) && isTextLabel(label) ? String(label) : undefined;
  const labelledBy = props['aria-labelledby'];
  const liveMessages = useMemo(() => (
    textLabel || labelledBy
      ? { guidance: createAriaGuidance({ labelledBy, label: textLabel }), ...ariaLiveMessages }
      : ariaLiveMessages
  ), [textLabel, labelledBy, ariaLiveMessages]);

  const handleOnIconStartClick = useCallback(() => {
    onIconStartClick?.(defaultValue);
  }, [onIconStartClick, defaultValue]);

  const handleOnIconEndClick = useCallback(() => {
    onIconEndClick?.(defaultValue);
  }, [onIconEndClick, defaultValue]);

  if (process.env.NODE_ENV !== 'production') {
    warnLabelUsage({
      component: 'DSelect',
      label,
      // `{...props}` is spread after `ariaLabel`, so a native `aria-label` in it
      // is the one that reaches the input, even when it is `undefined`.
      hasAccessibleName: !!('aria-label' in props ? props['aria-label'] : ariaLabel)
        || !!labelledBy,
      accessibleNameProp: 'ariaLabel',
      floatingLabel,
    });
  }

  return (
    <div
      className={classNames(
        'd-select',
        className,
        {
          'd-select-floating': floatingLabel,
          disabled,
        },
      )}
      style={style}
      {...loading && { 'aria-busy': true }}
      {...dataAttributes}
    >
      {hasLabelContent(label) && (
        <DFormLabel htmlFor={inputId}>
          {label}
        </DFormLabel>
      )}
      <div
        className={classNames({
          'input-group': true,
          'has-validation': invalid,
          disabled,
        })}
      >
        {iconStart && (
          <button
            type="button"
            className="input-group-text"
            id={`${id}Start`}
            onClick={handleOnIconStartClick}
            disabled={disabled || loading}
            aria-label={iconStartAriaLabel}
            tabIndex={iconStartTabIndex}
          >
            <DIcon
              icon={iconStart}
              familyClass={iconStartFamilyClass}
              familyPrefix={iconStartFamilyPrefix}
            />
          </button>
        )}
        <Select<Option, IsMulti, Group>
          id={`${id}Container`}
          inputId={inputId}
          aria-label={ariaLabel ?? (
            hasLabelContent(label) || props['aria-labelledby'] ? undefined : 'Search for an option'
          )}
          ariaLiveMessages={liveMessages}
          styles={{
            control: (base) => ({
              ...base,
              minHeight: 'unset',
            }),
            container: (base) => ({
              ...base,
              flex: 1,
            }),
            menu: (base) => ({
              ...base,
              // `max-content` makes the menu as wide as its widest option, on
              // a single line. The control's width is the floor, so the menu
              // is never narrower than the field it belongs to.
              width: menuWithMaxContent ? 'max-content' : '100%',
              minWidth: '100%',
              zIndex: 1000,
            }),
          }}
          className={classNames('d-select-component', {
            'is-invalid': invalid,
            'is-valid': valid,
          })}
          classNamePrefix="d-select"
          isDisabled={disabled}
          isClearable={clearable}
          isLoading={loading}
          isRtl={rtl}
          isSearchable={searchable}
          isMulti={multi}
          defaultValue={defaultValue}
          placeholder={floatingLabel ? '' : placeholder}
          unstyled
          components={{
            Placeholder: DSelectPlaceholder,
            DropdownIndicator: DSelectDropdownIndicator,
            ClearIndicator: DSelectClearIndicator,
            MultiValueRemove: DSelectMultiValueRemove,
            LoadingIndicator: DSelectLoadingIndicator,
            ...components,
          }}
          {...props}
        />
        {(iconEnd && !loading) && (
          <button
            type="button"
            className="input-group-text"
            id={`${id}End`}
            onClick={handleOnIconEndClick}
            disabled={disabled || loading}
            aria-label={iconEndAriaLabel}
            tabIndex={iconEndTabIndex}
          >
            {iconEnd && (
              <DIcon
                icon={iconEnd}
                familyClass={iconEndFamilyClass}
                familyPrefix={iconEndFamilyPrefix}
              />
            )}
          </button>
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

export default Object.assign(DSelect, {
  OptionCheck: DSelectOptionCheck,
  OptionIcon: DSelectOptionIcon,
  SingleValueIconText: DSelectSingleValueIconText,
  DropdownIndicator: DSelectDropdownIndicator,
  ClearIndicator: DSelectClearIndicator,
  MultiValueRemove: DSelectMultiValueRemove,
  LoadingIndicator: DSelectLoadingIndicator,
  OptionEmoji: DSelectOptionEmoji,
  SingleValueEmoji: DSelectSingleValueEmoji,
  SingleValueEmojiText: DSelectSingleValueEmojiText,
  Placeholder: DSelectPlaceholder,
});
