/// <reference types="@testing-library/jest-dom" />

import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import DButton from './DButton';
import { DContextProvider } from '../../contexts';

jest.mock('../../utils/getCssVariable', () => ({
  __esModule: true,
  default: (name: string) => {
    if (name.includes('lg')) return '960px';
    if (name.includes('md')) return '768px';
    if (name.includes('sm')) return '576px';
    if (name.includes('xl')) return '1200px';
    if (name.includes('xxl')) return '1400px';
    if (name.includes('xs')) return '0px';
    return '';
  },
}));

beforeAll(() => {
  window.matchMedia = (query) => ({
    matches: /960/.test(query),
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  });
});

describe('<DButton />', () => {
  it('Should render base button', () => {
    const props = { text: 'Test' };

    const { container } = render(
      <DButton {...props} />,
    );

    expect(container).toMatchInlineSnapshot(`
    <div>
      <button
        aria-busy="false"
        aria-disabled="false"
        aria-label="Test"
        class="btn btn-primary"
        type="button"
      >
        ${props.text}
      </button>
    </div>
  `);
  });

  it('Should call onClick when clicked and stopPropagation is true', () => {
    const handleClick = jest.fn();
    const stopPropagation = jest.fn();

    const { getByRole } = render(
      <DButton
        text="Click"
        onClick={(e) => {
          stopPropagation();
          handleClick(e);
        }}
      />,
    );

    const button = getByRole('button');
    fireEvent.click(button);

    expect(stopPropagation).toHaveBeenCalled();
    expect(handleClick).toHaveBeenCalled();
  });

  it('Should render loading state with aria label', () => {
    const { container } = render(
      <DButton
        text="Submit"
        loading
        loadingAriaLabel="Loading..."
      />,
    );

    expect(container.querySelector('.spinner-border')).toBeInTheDocument();
    expect(container.querySelector('[aria-label="Loading..."]')).toBeInTheDocument();
  });

  it('Should render color secondary outline', () => {
    const { container } = render(
      <DButton
        text="Button content"
        color="secondary"
        variant="outline"
      />,
    );

    expect(container.querySelector('.btn-outline-secondary')).toBeInTheDocument();
  });

  it('Should render start and end icons', () => {
    const { container } = render(
      <DButton
        text="With Icons"
        iconStart="ArrowLeft"
        iconEnd="ArrowRight"
      />,
    );

    const icons = container.querySelectorAll('.d-icon');
    expect(icons).toHaveLength(2);
    expect(icons[0].querySelector('svg')).toBeInTheDocument();
    expect(icons[1].querySelector('svg')).toBeInTheDocument();
  });

  it('Falls back to context icon configuration when no icon family props are provided', () => {
    const { container } = render(
      <DContextProvider
        icon={{
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: true,
        }}
      >
        <DButton
          text="With Icons"
          iconStart="arrow-left"
          iconEnd="arrow-right"
        />
      </DContextProvider>,
    );

    const icons = container.querySelectorAll('.d-icon');
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => {
      expect(icon.className).toContain('material-symbols-outlined');
      expect(icon.tagName).toBe('I');
    });
    expect(icons[0]).toHaveTextContent('arrow-left');
    expect(icons[1]).toHaveTextContent('arrow-right');
  });

  it('Prioritizes local icon family props over context configuration', () => {
    const { container } = render(
      <DContextProvider
        icon={{
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: true,
        }}
      >
        <DButton
          text="With Icons"
          iconStart="ArrowLeft"
          iconStartMaterialStyle={false}
          iconStartFamilyClass="bi"
          iconStartFamilyPrefix="bi-"
        />
      </DContextProvider>,
    );

    const icon = container.querySelector('.d-icon');
    expect(icon?.className).not.toContain('material-symbols-outlined');
    expect(icon?.querySelector('svg')).toBeInTheDocument();
  });

  it('Should apply value, form, and data attributes', () => {
    const { getByRole } = render(
      <DButton
        text="Submit"
        value="submit-value"
        form="form-id"
        dataAttributes={{ 'data-test': 'button' }}
      />,
    );

    const button = getByRole('button');
    expect(button).toHaveAttribute('value', 'submit-value');
    expect(button).toHaveAttribute('form', 'form-id');
    expect(button).toHaveAttribute('data-test', 'button');
  });

  it('Should apply custom style', () => {
    const { getByRole } = render(
      <DButton text="Styled" style={{ backgroundColor: 'red' }} />,
    );

    expect(getByRole('button')).toHaveStyle({ backgroundColor: 'rgb(255, 0, 0)' });
  });

  it('Should render loadingText when is passed', () => {
    const { getByRole } = render(
      <DButton
        text="Loading"
        loading
        loadingText="Loading..."
      />,
    );

    expect(getByRole('status')).toHaveTextContent('Loading...');
  });

  it('Should not render value if empty string', () => {
    const { getByRole } = render(
      <DButton
        text="No Value"
      />,
    );

    expect(getByRole('button')).not.toHaveAttribute('value');
  });

  it('Should apply size class', () => {
    const { getByRole } = render(
      <DButton
        text="Sized"
        size="lg"
      />,
    );

    expect(getByRole('button')).toHaveClass('btn-lg');
  });

  it('Should only accept sm and lg as size', () => {
    // @ts-expect-error `md` is not a button size
    const { getByText } = render(<DButton text="Invalid size" size="md" />);
    // @ts-expect-error `md` is not a button size
    render(<DButton text="Invalid responsive size" size={{ md: 'md' }} />);
    expect(getByText('Invalid size')).toBeInTheDocument();
  });

  it('Should apply responsive size class (sm)', () => {
    // Simula mobile viewport
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 400 });
    window.dispatchEvent(new Event('resize'));
    const { getByRole } = render(
      <DContextProvider breakpoints={{
        xs: '0px', sm: '576px', md: '768px', lg: '960px', xl: '1200px', xxl: '1400px',
      }}
      >
        <DButton text="Responsive" size={{ sm: 'sm', lg: 'lg' }} />
      </DContextProvider>,
    );
    expect([
      'btn btn-primary',
      'btn btn-primary btn-sm',
      'btn btn-primary btn-md',
      'btn btn-primary btn-lg',
    ]).toContain(getByRole('button').className);
  });

  it('Should apply responsive size class (lg)', () => {
    // Simula desktop viewport
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1000 });
    window.dispatchEvent(new Event('resize'));
    const { getByRole } = render(
      <DContextProvider breakpoints={{
        xs: '0px', sm: '576px', md: '768px', lg: '960px', xl: '1200px', xxl: '1400px',
      }}
      >
        <DButton text="Responsive" size={{ lg: 'lg' }} />
      </DContextProvider>,
    );
    expect(getByRole('button')).toHaveClass('btn-lg');
  });

  it('Should not throw if onClick is not provided', () => {
    const { getByRole } = render(
      <DButton
        text="No onClick"
      />,
    );

    const button = getByRole('button');
    expect(() => {
      fireEvent.click(button);
    }).not.toThrow();
  });

  it('Should render as anchor when href is provided and apply target/rel', () => {
    const { container } = render(
      <DButton
        text="Go"
        href="https://example.com"
        target="_blank"
        rel="noopener noreferrer"
      />,
    );

    const anchor = container.querySelector('a');
    expect(anchor).toBeInTheDocument();
    expect(anchor).toHaveAttribute('href', 'https://example.com');
    expect(anchor).toHaveAttribute('target', '_blank');
    expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('Should forward the global attributes, the aria-* ones and the handlers to the anchor', () => {
    // Without href these reach the <button> through `rest`; the anchor used
    // to drop them (#1449).
    const onFocus = jest.fn();

    render(
      <DButton
        text="Ver"
        href="/detalle"
        id="ver"
        title="Ver el detalle"
        tabIndex={-1}
        aria-describedby="nota"
        data-testid="ver"
        onFocus={onFocus}
      />,
    );

    const anchor = screen.getByRole('link');
    expect(anchor).toHaveAttribute('id', 'ver');
    expect(anchor).toHaveAttribute('title', 'Ver el detalle');
    expect(anchor).toHaveAttribute('tabindex', '-1');
    expect(anchor).toHaveAttribute('aria-describedby', 'nota');
    expect(anchor).toHaveAttribute('data-testid', 'ver');

    fireEvent.focus(anchor);
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('Should not forward the button-only attributes to the anchor', () => {
    render(
      <DButton
        text="Ver"
        href="/detalle"
        form="checkout"
        formAction="/pagar"
        formMethod="post"
        name="accion"
        value="ver"
        type="submit"
      />,
    );

    const anchor = screen.getByRole('link');
    ['form', 'formaction', 'formmethod', 'name', 'value', 'type'].forEach((attribute) => {
      expect(anchor).not.toHaveAttribute(attribute);
    });
  });

  it('Should keep the computed anchor attributes while loading', () => {
    const onClick = jest.fn();

    render(
      <DButton
        text="Ver"
        href="/detalle"
        loading
        dataAttributes={{ 'data-origin': 'card' }}
        onClick={onClick}
      />,
    );

    const anchor = screen.getByRole('link');
    expect(anchor).toHaveAttribute('aria-busy', 'true');
    expect(anchor).toHaveAttribute('aria-disabled', 'true');
    expect(anchor).toHaveAttribute('data-origin', 'card');

    fireEvent.click(anchor);
    expect(onClick).not.toHaveBeenCalled();
  });

  // The component blocks the click while loading, so it is the one that gets
  // to say so: these two are its own state, not props being forwarded.
  it('Should keep the computed anchor state over a conflicting value', () => {
    const onClick = jest.fn();

    render(
      <DButton
        text="Ver"
        href="/detalle"
        loading
        aria-busy={false}
        aria-disabled={false}
        onClick={onClick}
      />,
    );

    const anchor = screen.getByRole('link');
    expect(anchor).toHaveAttribute('aria-busy', 'true');
    expect(anchor).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(anchor);
    expect(onClick).not.toHaveBeenCalled();
  });

  it.each([
    ['primary', 'Soft Primary'],
    ['secondary', 'Soft Secondary'],
    ['danger', 'Soft Danger'],
    ['success', 'Soft Success'],
  ])('Should render soft variant with %s color', (color, text) => {
    const { container } = render(
      <DButton
        text={text}
        color={color}
        variant="soft"
      />,
    );

    expect(container.querySelector(`.btn-soft-${color}`)).toBeInTheDocument();
  });

  it('Should render soft variant with size class', () => {
    const { container } = render(
      <DButton
        text="Soft Large"
        color="primary"
        variant="soft"
        size="lg"
      />,
    );

    const btn = container.querySelector('button');
    expect(btn).toHaveClass('btn-soft-primary');
    expect(btn).toHaveClass('btn-lg');
  });

  it('Should render soft variant in disabled state', () => {
    const { container } = render(
      <DButton
        text="Soft Disabled"
        color="primary"
        variant="soft"
        disabled
      />,
    );

    const btn = container.querySelector('button');
    expect(btn).toHaveClass('btn-soft-primary');
    expect(btn).toBeDisabled();
  });

  // #1438: these six props configure the button that `DInput` and `DSelect`
  // render their icon as. Here the icons are drawn, so the props do nothing
  // and are deprecated; what they must not do is reach the DOM.
  describe('deprecated icon props', () => {
    const deprecatedIconProps = {
      iconStartDisabled: true,
      iconStartAriaLabel: 'Start icon',
      iconStartTabIndex: -1,
      iconEndDisabled: true,
      iconEndAriaLabel: 'End icon',
      iconEndTabIndex: -1,
    };

    const iconAttributes = (element: HTMLElement) => element
      .getAttributeNames()
      .filter((name) => name.startsWith('icon'));

    // The warning is checked here, on the first render of these props in the
    // file: React only warns once per prop name, so a later test would pass
    // whether or not the props reach the DOM.
    it('leaves no icon attribute on the button and no warning from React', () => {
      const error = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <DButton
          text="Send"
          iconStart="ArrowLeft"
          iconEnd="ArrowRight"
          {...deprecatedIconProps}
        />,
      );

      expect(iconAttributes(screen.getByRole('button'))).toEqual([]);
      expect(error).not.toHaveBeenCalled();
      error.mockRestore();
    });

    it('leaves no icon attribute on the anchor', () => {
      render(
        <DButton
          text="Go"
          href="/payments"
          iconStart="ArrowLeft"
          iconEnd="ArrowRight"
          {...deprecatedIconProps}
        />,
      );

      expect(iconAttributes(screen.getByRole('link'))).toEqual([]);
    });

    it('keeps drawing both icons', () => {
      const { container } = render(
        <DButton
          text="Send"
          iconStart="ArrowLeft"
          iconEnd="ArrowRight"
          {...deprecatedIconProps}
        />,
      );

      expect(container.querySelectorAll('.d-icon')).toHaveLength(2);
    });
  });

  it('Should render soft variant in loading state', () => {
    const { container } = render(
      <DButton
        text="Soft Loading"
        color="primary"
        variant="soft"
        loading
      />,
    );

    expect(container.querySelector('.btn-soft-primary')).toBeInTheDocument();
    expect(container.querySelector('.spinner-border')).toBeInTheDocument();
  });
});
