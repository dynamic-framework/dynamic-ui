import {
  Children,
  useState,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useMemo,
} from 'react';
import classNames from 'classnames';

import type { PropsWithChildren } from 'react';

import TabContext, { TabsStateContext } from './TabContext';
import DTabContent from './components/DTabContent';
import DTabsProvider from './components/DTabsProvider';

import type { BaseProps } from '../interface';

export type DTabOption = {
  label: string | React.ReactNode;
  tab: string;
  disabled?: boolean;
};

export type TabVariant = 'tabs' | 'pills' | 'underline' | 'toggle-button-group';

type Props = BaseProps & PropsWithChildren<{
  classNameTab?: string;
  /**
   * Class for the panels container. It is only rendered when `DTabs` has
   * children, so a tab bar used as pure navigation leaves no empty node.
   */
  classNameContent?: string;
  onChange?: (option: DTabOption) => void;
  options: Array<DTabOption>;
  /**
   * Ignored inside `DTabs.Provider`, which owns the selection. Without it, the
   * first enabled tab is selected when omitted.
   */
  defaultSelected?: string;
  vertical?: boolean;
  variant?: TabVariant;
  ariaLabel?: string;
  ariaLabelledBy?: string;
}>;

function DTabs(
  {
    children,
    defaultSelected,
    onChange,
    options,
    className,
    classNameTab,
    classNameContent,
    style,
    vertical,
    variant = 'underline',
    dataAttributes,
    ariaLabel,
    ariaLabelledBy,
  }: Props,
) {
  const shared = useContext(TabsStateContext);
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const selected = shared
    ? shared.selected
    : ownSelected ?? options.find((opt) => !opt.disabled)?.tab;
  const setSelected = shared ? shared.setSelected : setOwnSelected;

  const onSelect = useCallback((option: DTabOption) => {
    if (option.tab) {
      setSelected(option.tab);
    }
    onChange?.(option);
  }, [onChange, setSelected]);

  useEffect(() => {
    setOwnSelected(defaultSelected);
  }, [defaultSelected]);

  const generateClasses = useMemo(
    () => ({
      nav: true,
      'd-tabs-nav-vertical': vertical && variant !== 'tabs',
      [`nav-${variant}`]: true,
      ...className && { [className]: true },
    }),
    [vertical, variant, className],
  );

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Ensure selected is never disabled
  useEffect(() => {
    if (options.length === 0) return;
    const selectedOption = options.find((opt) => opt.tab === selected);
    if (selectedOption && selectedOption.disabled) {
      const firstEnabled = options.find((opt) => !opt.disabled);
      if (firstEnabled) setSelected(firstEnabled.tab);
    }
  }, [options, selected, setSelected]);

  // Focus only moves in response to the user: arrow keys and clicks call
  // this directly. Changes to `selected` that don't come from an interaction
  // (mount, a new `defaultSelected`, the disabled-tab fallback above) leave
  // focus where it is, so the page doesn't scroll to the tablist and no other
  // element (a search field, an OTP input) loses focus.
  const focusTab = useCallback((idx: number) => {
    tabRefs.current[idx]?.focus();
  }, []);

  // An arrow key selects like a click does, `onChange` included: an
  // application that loads the panel from there would otherwise move the tab
  // and leave the content behind for anyone using the keyboard.
  const selectWithArrow = useCallback((idx: number) => {
    focusTab(idx);
    const option = options[idx];
    // Landing back on the tab already selected — the only one enabled — moves
    // nothing, so there is nothing to announce either.
    if (option.tab !== selected) {
      onSelect(option);
    }
  }, [focusTab, onSelect, options, selected]);

  const handleKeyDown = useCallback((idx: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    const count = options.length;
    if (count === 0) return;
    let next = idx;
    let prev = idx;
    if (e.key === 'ArrowRight' || (vertical && e.key === 'ArrowDown')) {
      e.preventDefault();
      for (let i = 0; i < count; i += 1) {
        next = (next + 1) % count;
        if (!options[next].disabled) {
          selectWithArrow(next);
          break;
        }
      }
    }
    if (e.key === 'ArrowLeft' || (vertical && e.key === 'ArrowUp')) {
      e.preventDefault();
      for (let i = 0; i < count; i += 1) {
        prev = (prev - 1 + count) % count;
        if (!options[prev].disabled) {
          selectWithArrow(prev);
          break;
        }
      }
    }
  }, [options, vertical, selectWithArrow]);

  let tablistProps = {};
  if (ariaLabelledBy) {
    tablistProps = { 'aria-labelledby': ariaLabelledBy };
  } else if (ariaLabel) {
    tablistProps = { 'aria-label': ariaLabel };
  }

  const isSelected = useCallback((tab: DTabOption['tab']) => (
    selected === tab
  ), [selected]);

  const value = useMemo(() => ({
    isSelected,
  }), [isSelected]);

  return (
    <TabContext.Provider value={value}>
      <div
        className={classNames({
          'd-tabs': true,
          'd-tabs-column': !vertical || variant === 'tabs',
        })}
        style={style}
        {...dataAttributes}
      >
        <ul
          className={classNames(generateClasses)}
          role="tablist"
          aria-orientation={vertical ? 'vertical' : undefined}
          {...tablistProps}
        >
          {options.map((option, idx) => {
            const isTabSelected = !!option.tab && option.tab === selected;
            return (
              <li
                role="presentation"
                key={option.tab}
                className="nav-item"
              >
                <button
                  ref={(element) => {
                    tabRefs.current[idx] = element;
                  }}
                  id={`${option.tab}Tab`}
                  className={classNames(
                    'nav-link',
                    { active: isTabSelected },
                    classNameTab,
                  )}
                  type="button"
                  role="tab"
                  aria-controls={`${option.tab}Pane`}
                  aria-selected={isTabSelected}
                  tabIndex={isTabSelected ? 0 : -1}
                  disabled={option.disabled}
                  onClick={() => {
                    focusTab(idx);
                    onSelect(option);
                  }}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
        {Children.toArray(children).length > 0 && (
          <div className={classNames('d-tabs-content tab-content', classNameContent)}>
            {children}
          </div>
        )}
      </div>
    </TabContext.Provider>
  );
}

export default Object.assign(DTabs, {
  Tab: DTabContent,
  Provider: DTabsProvider,
});
