import { Fragment, StrictMode } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import DTabs, { DTabOption } from './DTabs';

const options: DTabOption[] = [
  { label: 'Tab 1', tab: 'tab1' },
  { label: 'Tab 2', tab: 'tab2' },
  { label: 'Tab 3', tab: 'tab3', disabled: true },
];

describe('<DTabs />', () => {
  it('selects first enabled tab if defaultSelected is disabled', () => {
    const opts = [
      { label: 'Tab 1', tab: 'tab1', disabled: true },
      { label: 'Tab 2', tab: 'tab2' },
      { label: 'Tab 3', tab: 'tab3', disabled: true },
    ];
    render(
      <DTabs options={opts} defaultSelected="tab1">
        <div>Tab Content</div>
      </DTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveClass('active');
  });

  it('arrow keys move focus and skip disabled tabs', () => {
    const opts = [
      { label: 'Tab 1', tab: 'tab1' },
      { label: 'Tab 2', tab: 'tab2', disabled: true },
      { label: 'Tab 3', tab: 'tab3' },
    ];
    render(
      <DTabs options={opts} defaultSelected="tab1">
        <div>Tab Content</div>
      </DTabs>,
    );
    const tab1 = screen.getByRole('tab', { name: 'Tab 1' });
    const tab3 = screen.getByRole('tab', { name: 'Tab 3' });
    tab1.focus();
    fireEvent.keyDown(tab1, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tab3);
    fireEvent.keyDown(tab3, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(tab1);
  });

  // #1452 — the arrows moved the selection without telling the application,
  // so a panel loaded from `onChange` stayed behind for keyboard users.
  describe('the arrows announce the change like a click does', () => {
    it.each([
      ['ArrowRight', 'ArrowLeft', false],
      ['ArrowDown', 'ArrowUp', true],
    ])('calls onChange once on %s and %s', (forward, backward, vertical) => {
      const onChange = jest.fn();
      const opts = [
        { label: 'Tab 1', tab: 'tab1' },
        { label: 'Tab 2', tab: 'tab2' },
      ];
      render(<DTabs options={opts} defaultSelected="tab1" onChange={onChange} vertical={vertical} />);
      const tab1 = screen.getByRole('tab', { name: 'Tab 1' });
      const tab2 = screen.getByRole('tab', { name: 'Tab 2' });

      tab1.focus();
      fireEvent.keyDown(tab1, { key: forward });
      expect(tab2).toHaveAttribute('aria-selected', 'true');
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(opts[1]);

      fireEvent.keyDown(tab2, { key: backward });
      expect(onChange).toHaveBeenCalledTimes(2);
      expect(onChange).toHaveBeenLastCalledWith(opts[0]);
    });

    it('announces the tab a click would select, skipping the disabled ones', () => {
      const onChange = jest.fn();
      const opts = [
        { label: 'Tab 1', tab: 'tab1' },
        { label: 'Tab 2', tab: 'tab2', disabled: true },
        { label: 'Tab 3', tab: 'tab3' },
      ];
      render(<DTabs options={opts} defaultSelected="tab1" onChange={onChange} />);
      const tab1 = screen.getByRole('tab', { name: 'Tab 1' });

      tab1.focus();
      fireEvent.keyDown(tab1, { key: 'ArrowRight' });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(opts[2]);
    });

    it('says nothing when the arrow lands back on the selected tab', () => {
      const onChange = jest.fn();
      const opts = [
        { label: 'Tab 1', tab: 'tab1' },
        { label: 'Tab 2', tab: 'tab2', disabled: true },
      ];
      render(<DTabs options={opts} defaultSelected="tab1" onChange={onChange} />);
      const tab1 = screen.getByRole('tab', { name: 'Tab 1' });

      tab1.focus();
      fireEvent.keyDown(tab1, { key: 'ArrowRight' });

      expect(tab1).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
    });

    it('says nothing on mount or when defaultSelected changes', () => {
      const onChange = jest.fn();
      const { rerender } = render(
        <DTabs options={options} defaultSelected="tab1" onChange={onChange} />,
      );
      expect(onChange).not.toHaveBeenCalled();

      rerender(<DTabs options={options} defaultSelected="tab2" onChange={onChange} />);

      expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveAttribute('aria-selected', 'true');
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  it.each([
    ['without StrictMode', false],
    ['under StrictMode', true],
  ])('does not move focus to the selected tab on mount %s', (_, strict) => {
    const Wrapper = strict ? StrictMode : Fragment;
    const { rerender } = render(<Wrapper><input aria-label="Search" /></Wrapper>);
    const search = screen.getByRole('textbox', { name: 'Search' });
    search.focus();
    rerender(
      <Wrapper>
        <input aria-label="Search" />
        <DTabs options={options} defaultSelected="tab1">
          <div>Tab Content</div>
        </DTabs>
      </Wrapper>,
    );
    expect(search).toHaveFocus();
  });

  it('does not move focus on mount when falling back from a disabled defaultSelected', () => {
    const opts = [
      { label: 'Tab 1', tab: 'tab1', disabled: true },
      { label: 'Tab 2', tab: 'tab2' },
    ];
    render(
      <DTabs options={opts} defaultSelected="tab1">
        <div>Tab Content</div>
      </DTabs>,
    );
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveClass('active');
    expect(document.body).toHaveFocus();
  });

  it('does not move focus when defaultSelected changes programmatically', () => {
    const { rerender } = render(
      <>
        <button type="button">Next step</button>
        <DTabs options={options} defaultSelected="tab1">
          <div>Tab Content</div>
        </DTabs>
      </>,
    );
    const next = screen.getByRole('button', { name: 'Next step' });
    next.focus();
    rerender(
      <>
        <button type="button">Next step</button>
        <DTabs options={options} defaultSelected="tab2">
          <div>Tab Content</div>
        </DTabs>
      </>,
    );
    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveClass('active');
    expect(next).toHaveFocus();
  });

  it('focuses the tab the user clicks', () => {
    render(
      <DTabs options={options} defaultSelected="tab1">
        <div>Tab Content</div>
      </DTabs>,
    );
    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    fireEvent.click(tab2);
    expect(tab2).toHaveClass('active');
    expect(tab2).toHaveFocus();
  });

  it('applies aria-label and aria-labelledby correctly', () => {
    const opts = [
      { label: 'Tab 1', tab: 'tab1' },
      { label: 'Tab 2', tab: 'tab2' },
    ];
    const { rerender } = render(
      <DTabs options={opts} defaultSelected="tab1" ariaLabel="My Tabs">
        <div>Tab Content</div>
      </DTabs>,
    );
    const tablist = screen.getByRole('tablist');
    expect(tablist).toHaveAttribute('aria-label', 'My Tabs');
    rerender(
      <DTabs options={opts} defaultSelected="tab1" ariaLabelledBy="my-label">
        <div>Tab Content</div>
      </DTabs>,
    );
    const tablist2 = screen.getByRole('tablist');
    expect(tablist2).toHaveAttribute('aria-labelledby', 'my-label');
    expect(tablist2).not.toHaveAttribute('aria-label');
  });

  it('renders tabs and selects default tab', () => {
    render(
      <DTabs
        options={options}
        defaultSelected="tab1"
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveClass('active');
    expect(screen.getByText('Tab Content')).toBeInTheDocument();
  });

  it('changes tab on click and calls onChange', () => {
    const handleChange = jest.fn();

    render(
      <DTabs
        options={options}
        defaultSelected="tab1"
        onChange={handleChange}
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    fireEvent.click(tab2);

    expect(tab2).toHaveClass('active');
    expect(handleChange).toHaveBeenCalledWith(options[1]);
  });

  it('does not call onChange when clicking disabled tab', () => {
    const handleChange = jest.fn();

    render(
      <DTabs
        options={options}
        defaultSelected="tab1"
        onChange={handleChange}
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    const disabledTab = screen.getByRole('tab', { name: 'Tab 3' });
    fireEvent.click(disabledTab);

    expect(disabledTab).not.toHaveClass('active');
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('calls onChange even if tab is falsy', () => {
    const handleChange = jest.fn();

    const invalidOption = { label: 'No Tab', tab: '' };

    render(
      <DTabs
        options={[invalidOption]}
        defaultSelected="tab1"
        onChange={handleChange}
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    const button = screen.getByRole('tab', { name: 'No Tab' });
    fireEvent.click(button);

    expect(handleChange).toHaveBeenCalledWith(invalidOption);
    // No cambio de selección, porque tab es ''
    expect(screen.getByRole('tab', { name: 'No Tab' })).not.toHaveClass('active');
  });

  it('Apply vertical classname', () => {
    const { container } = render(
      <DTabs
        options={[{ label: 'Tab 1', tab: 'tab1' }]}
        defaultSelected="tab1"
        vertical
        variant="pills"
      >
        <div>Contenido</div>
      </DTabs>,
    );

    const nav = container.querySelector('ul[role="tablist"]');
    expect(nav).toHaveClass('d-tabs-nav-vertical');
    expect(nav).toHaveClass('nav-pills');
  });

  it('Add custom className to generateClasses', () => {
    const { container } = render(
      <DTabs
        options={[{ label: 'Tab 1', tab: 'tab1' }]}
        defaultSelected="tab1"
        className="custom-tabs"
      >
        <div>Contenido</div>
      </DTabs>,
    );

    const nav = container.querySelector('ul[role="tablist"]');
    expect(nav).toHaveClass('custom-tabs');
  });

  it('does not fail if onChange is not provided', () => {
    const invalidOption = { label: 'No Tab', tab: '' };

    render(
      <DTabs
        options={[invalidOption]}
        defaultSelected="tab1"
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    const button = screen.getByRole('tab', { name: 'No Tab' });

    expect(() => fireEvent.click(button)).not.toThrow();
  });

  it('applies correct variant class', () => {
    const { container } = render(
      <DTabs
        options={options}
        defaultSelected="tab1"
        variant="pills"
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    const nav = container.querySelector('ul[role="tablist"]');
    expect(nav).toHaveClass('nav-pills');
  });

  it('renders vertical layout when vertical is true', () => {
    const { container } = render(
      <DTabs
        options={options}
        defaultSelected="tab1"
        vertical
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    const nav = container.querySelector('ul[role="tablist"]');
    expect(nav).toHaveClass('d-tabs-nav-vertical');
  });

  it('does not render the panels container without children', () => {
    const { container } = render(<DTabs options={options} defaultSelected="tab1" />);
    expect(container.querySelector('.d-tabs-content')).toBeNull();
  });

  it('does not render the panels container when children render nothing', () => {
    const { container } = render(
      <DTabs options={options} defaultSelected="tab1">
        {null}
        {false}
      </DTabs>,
    );
    expect(container.querySelector('.d-tabs-content')).toBeNull();
  });

  it('applies classNameContent to the panels container', () => {
    const { container } = render(
      <DTabs options={options} defaultSelected="tab1" classNameContent="mb-0 custom-content">
        <div>Tab Content</div>
      </DTabs>,
    );
    expect(container.querySelector('.d-tabs-content')).toHaveClass('tab-content', 'mb-0', 'custom-content');
  });

  it('reacts to changes in defaultSelected prop', () => {
    const { rerender } = render(
      <DTabs
        options={options}
        defaultSelected="tab1"
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveClass('active');

    rerender(
      <DTabs
        options={options}
        defaultSelected="tab2"
      >
        <div>Tab Content</div>
      </DTabs>,
    );

    expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveClass('active');
  });

  it('selects the first enabled tab when defaultSelected is omitted', () => {
    const opts = [
      { label: 'Tab 1', tab: 'tab1', disabled: true },
      { label: 'Tab 2', tab: 'tab2' },
    ];
    render(<DTabs options={opts} />);
    const tab2 = screen.getByRole('tab', { name: 'Tab 2' });
    expect(tab2).toHaveClass('active');
    expect(tab2).toHaveAttribute('tabindex', '0');
  });

  describe('DTabs.Provider', () => {
    function Layout({ onChange }: { onChange?: (option: DTabOption) => void }) {
      return (
        <DTabs.Provider defaultSelected="tab1">
          <header>
            <DTabs options={options} onChange={onChange} />
          </header>
          <main>
            <DTabs.Tab tab="tab1">Panel 1</DTabs.Tab>
            <DTabs.Tab tab="tab2">Panel 2</DTabs.Tab>
          </main>
        </DTabs.Provider>
      );
    }

    it('renders panels outside the DTabs tree', () => {
      render(<Layout />);
      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveClass('active');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel 1');
      expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab1Tab');
    });

    it('switches the outside panel and calls onChange', () => {
      const onChange = jest.fn();
      render(<Layout onChange={onChange} />);
      fireEvent.click(screen.getByRole('tab', { name: 'Tab 2' }));
      expect(screen.getByRole('tab', { name: 'Tab 2' })).toHaveClass('active');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel 2');
      expect(onChange).toHaveBeenCalledWith(options[1]);
    });

    it('ignores the defaultSelected of a DTabs inside the provider', () => {
      function Bar({ show }: { show: boolean }) {
        return (
          <DTabs.Provider defaultSelected="tab1">
            {show && <DTabs options={options} defaultSelected="tab2" />}
            <DTabs.Tab tab="tab1">Panel 1</DTabs.Tab>
          </DTabs.Provider>
        );
      }
      const { rerender } = render(<Bar show={false} />);
      rerender(<Bar show />);
      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveClass('active');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel 1');
    });

    it('keeps the selection of a DTabs nested in a panel independent', () => {
      const nested = [
        { label: 'Inner A', tab: 'innerA' },
        { label: 'Inner B', tab: 'innerB' },
      ];
      render(
        <DTabs.Provider defaultSelected="tab1">
          <DTabs options={options} />
          <DTabs.Tab tab="tab1">
            <DTabs options={nested} defaultSelected="innerA" />
          </DTabs.Tab>
        </DTabs.Provider>,
      );
      fireEvent.click(screen.getByRole('tab', { name: 'Inner B' }));
      expect(screen.getByRole('tab', { name: 'Inner B' })).toHaveClass('active');
      expect(screen.getByRole('tab', { name: 'Tab 1' })).toHaveClass('active');
    });
  });
});
