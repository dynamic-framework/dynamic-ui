import {
  useCallback,
  useMemo,
  type ComponentType,
} from 'react';
import DatePicker from 'react-datepicker';

import type {
  DatePickerProps,
  ReactDatePickerCustomHeaderProps,
} from 'react-datepicker';

import { Locale } from 'date-fns';
import DDatePickerTime from './components/DDatePickerTime';
import DDatePickerInput from './components/DDatePickerInput';
import DDatePickerHeaderSelector, { PickerType } from './components/DDatePickerHeaderSelector';

import type {
  BaseProps,
  ButtonVariant,
  ComponentColor,
  ComponentSize,
  FamilyIconProps,
} from '../interface';

type Props =
& BaseProps
& FamilyIconProps
& Omit<DatePickerProps,
| 'showMonthDropdown'
| 'showMonthYearDropdown'
| 'showYearDropdown'
| 'useShortMonthInDropdown'
| 'yearDropdownItemNumber'
| 'scrollableYearDropdown'
| 'dropdownMode'
| 'yearItemNumber'
| 'portalId'
| 'withPortal'
| 'onPortalKeyDown'
| 'portalHost'
| 'locale'
>
& {
  inputLabel?: string;
  inputHint?: string;
  inputAriaLabel?: string;
  inputActionAriaLabel?: string;
  iconInput?: string;
  /**
   * Id for the date field. It wins over the `id` of `react-datepicker`, which
   * writes it on the same input. Without it the field takes a generated id,
   * so two date pickers on a page never share one.
   */
  inputId?: string;
  timeId?: string;
  iconHeaderPrev?: string;
  iconHeaderNext?: string;
  iconHeaderSize?: ComponentSize;
  headerPrevMonthAriaLabel?: string;
  headerNextMonthAriaLabel?: string;
  /** Accessible name of the previous-year button, used by the year picker. */
  headerPrevYearAriaLabel?: string;
  /** Accessible name of the next-year button, used by the year picker. */
  headerNextYearAriaLabel?: string;
  headerButtonVariant?: ButtonVariant;
  headerButtonColor?: ComponentColor;
  minYearSelect?: number;
  maxYearSelect?: number;
  invalid?: boolean;
  valid?: boolean;
  placeholder?: string;
  showHeaderSelectors?: boolean;
  formatHeaderDate?: string;
  locale?: Locale,
  ariaLabelInputTime?: string;
};

export default function DDatePicker(
  {
    inputLabel,
    inputHint,
    inputAriaLabel,
    ariaLabelInputTime,
    inputActionAriaLabel = 'open calendar',
    inputId,
    timeId = 'input-time',
    minYearSelect,
    maxYearSelect,
    iconHeaderSize,
    iconHeaderPrev,
    iconHeaderNext,
    iconMaterialStyle,
    iconInput,
    headerPrevMonthAriaLabel,
    headerNextMonthAriaLabel,
    headerPrevYearAriaLabel,
    headerNextYearAriaLabel,
    headerButtonVariant,
    headerButtonColor,
    invalid = false,
    valid = false,
    renderCustomHeader: renderCustomHeaderProp,
    className,
    dateFormatCalendar: dateFormatCalendarProp,
    style,
    dataAttributes,
    placeholder,
    showHeaderSelectors,
    formatHeaderDate,
    ...props
  }: Props,
) {
  // Some test runtimes can resolve react-datepicker as a module object.
  // Normalize to a renderable component for both function and { default } shapes.
  const SafeDatePicker = useMemo<ComponentType<DatePickerProps>>(() => {
    const interopDefault = (DatePicker as unknown as { default?: unknown }).default;

    if (interopDefault !== undefined) {
      return interopDefault as ComponentType<DatePickerProps>;
    }

    if (typeof DatePicker === 'function') {
      return DatePicker as unknown as ComponentType<DatePickerProps>;
    }

    return DatePicker as unknown as ComponentType<DatePickerProps>;
  }, []);

  const pickerType = useMemo(() => {
    if (props.showQuarterYearPicker) return PickerType.Quarter;
    if (props.showMonthYearPicker) return PickerType.Month;
    if (props.showYearPicker) return PickerType.Year;
    return PickerType.Default;
  }, [
    props.showQuarterYearPicker,
    props.showMonthYearPicker,
    props.showYearPicker,
  ]);

  const DatePickerHeader = useCallback((headerProps: ReactDatePickerCustomHeaderProps) => (
    <DDatePickerHeaderSelector
      {...headerProps}
      monthsShown={props.monthsShown}
      prevMonthAriaLabel={headerPrevMonthAriaLabel}
      nextMonthAriaLabel={headerNextMonthAriaLabel}
      prevYearAriaLabel={headerPrevYearAriaLabel}
      nextYearAriaLabel={headerNextYearAriaLabel}
      iconPrev={iconHeaderPrev}
      iconNext={iconHeaderNext}
      iconSize={iconHeaderSize}
      variant={headerButtonVariant}
      color={headerButtonColor}
      minYearSelect={minYearSelect}
      maxYearSelect={maxYearSelect}
      pickerType={pickerType}
      showHeaderSelectors={showHeaderSelectors}
      formatHeaderDate={formatHeaderDate}
      locale={props.locale}
    />
  ), [
    headerPrevMonthAriaLabel,
    headerNextMonthAriaLabel,
    headerPrevYearAriaLabel,
    headerNextYearAriaLabel,
    headerButtonVariant,
    headerButtonColor,
    iconHeaderPrev,
    iconHeaderNext,
    iconHeaderSize,
    minYearSelect,
    maxYearSelect,
    pickerType,
    showHeaderSelectors,
    formatHeaderDate,
    props.monthsShown,
    props.locale,
  ]);

  const defaultRenderCustomHeader = useCallback((headerProps: ReactDatePickerCustomHeaderProps) => (
    <DatePickerHeader {...headerProps} />
  ), [DatePickerHeader]);

  const renderCustomHeader = useMemo(
    () => (renderCustomHeaderProp || defaultRenderCustomHeader),
    [defaultRenderCustomHeader, renderCustomHeaderProp],
  );

  return (
    <SafeDatePicker
      {...dataAttributes}
      {...props as DatePickerProps}
      calendarClassName="d-date-picker"
      renderCustomHeader={renderCustomHeader}
      placeholderText={placeholder}
      customInput={(
        <DDatePickerInput
          inputId={inputId}
          aria-label={inputAriaLabel}
          iconEndAriaLabel={inputActionAriaLabel}
          iconMaterialStyle={iconMaterialStyle}
          iconEnd={iconInput}
          inputLabel={inputLabel}
          className={className}
          style={style}
          invalid={invalid}
          valid={valid}
          hint={inputHint}
        />
      )}
      customTimeInput={(
        <DDatePickerTime
          id={timeId}
          aria-label={ariaLabelInputTime}
        />
      )}
    />
  );
}
