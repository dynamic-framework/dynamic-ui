/// <reference types="@testing-library/jest-dom" />

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DButtonIcon from './DButtonIcon';
import { DContextProvider } from '../../contexts';

describe('<DButtonIcon />', () => {
  it('Should render base icon button', () => {
    const props = { icon: 'X' };

    const { container } = render(
      <DButtonIcon {...props} />,
    );

    const button = container.querySelector('button');
    const icon = button?.querySelector('.d-icon');

    expect(button).toHaveClass('btn', 'd-button-icon', 'btn-primary');
    expect(icon).toBeInTheDocument();
    expect(icon?.querySelector('svg')).toBeInTheDocument();
  });

  it('Should call onClick when clicked and stopPropagation is true', () => {
    const handleClick = jest.fn();
    const stopPropagation = jest.fn();

    const { getByRole } = render(
      <DButtonIcon
        icon="Check"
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
      <DButtonIcon
        icon="Check"
        loading
        loadingAriaLabel="Loading..."
      />,
    );

    expect(container.querySelector('.spinner-border')).toBeInTheDocument();
    expect(container.querySelector('[aria-label="Loading..."]')).toBeInTheDocument();
  });

  it('Should render color secondary outline', () => {
    const { container } = render(
      <DButtonIcon
        icon="Check"
        color="secondary"
        variant="outline"
      />,
    );

    expect(container.querySelector('.btn-outline-secondary')).toBeInTheDocument();
  });

  it('Should disable button when state is disabled', () => {
    const handleClick = jest.fn();

    const { getByRole } = render(
      <DButtonIcon
        icon="Check"
        state="disabled"
        onClick={(e) => {
          handleClick(e);
        }}
      />,
    );

    const button = getByRole('button');
    fireEvent.click(button);

    expect(getByRole('button')).toBeDisabled();
    expect(handleClick).toHaveBeenCalledTimes(0);
  });

  it('Should apply data attributes', () => {
    const { getByRole } = render(
      <DButtonIcon
        icon="Check"
        dataAttributes={{ 'data-test': 'button' }}
      />,
    );

    const button = getByRole('button');
    expect(button).toHaveAttribute('data-test', 'button');
  });

  it('Should apply custom style', () => {
    const { getByRole } = render(
      <DButtonIcon icon="Check" style={{ backgroundColor: 'red' }} />,
    );

    expect(getByRole('button')).toHaveStyle({ backgroundColor: 'rgb(255, 0, 0)' });
  });

  it('Should apply state class when state is not disabled', () => {
    const { getByRole } = render(
      <DButtonIcon
        icon="Check"
        state="active"
        disabled={false}
      />,
    );

    expect(getByRole('button')).toHaveClass('active');
  });

  it('Should not render icon when loading is true', () => {
    const { getByRole } = render(
      <DButtonIcon
        icon="Check"
        loading
      />,
    );

    const icon = getByRole('button').querySelector('i');
    expect(icon).not.toBeInTheDocument();
  });

  it('Should apply size class', () => {
    const { getByRole } = render(
      <DButtonIcon
        icon="Check"
        size="lg"
      />,
    );

    expect(getByRole('button')).toHaveClass('btn-lg');
  });

  it('Should not throw if onClick is not provided', () => {
    const { getByRole } = render(
      <DButtonIcon
        icon="Check"
      />,
    );

    const button = getByRole('button');
    expect(() => {
      fireEvent.click(button);
    }).not.toThrow();
  });

  it('Should render as anchor when href is provided and apply target/rel', () => {
    const { container } = render(
      <DButtonIcon
        icon="ArrowRight"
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

    const { container } = render(
      <DButtonIcon
        icon="X"
        aria-label="Ver"
        href="/detalle"
        id="ver"
        title="Ver el detalle"
        tabIndex={-1}
        aria-describedby="nota"
        data-testid="ver"
        onFocus={onFocus}
      />,
    );

    const anchor = container.querySelector('a') as HTMLAnchorElement;
    expect(anchor).toHaveAttribute('id', 'ver');
    expect(anchor).toHaveAttribute('title', 'Ver el detalle');
    expect(anchor).toHaveAttribute('tabindex', '-1');
    expect(anchor).toHaveAttribute('aria-describedby', 'nota');
    expect(anchor).toHaveAttribute('data-testid', 'ver');

    fireEvent.focus(anchor);
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('Should not forward the button-only attributes to the anchor', () => {
    const { container } = render(
      <DButtonIcon
        icon="X"
        aria-label="Ver"
        href="/detalle"
        form="checkout"
        formAction="/pagar"
        formMethod="post"
        name="accion"
        value="ver"
        type="submit"
      />,
    );

    const anchor = container.querySelector('a') as HTMLAnchorElement;
    ['form', 'formaction', 'formmethod', 'name', 'value', 'type'].forEach((attribute) => {
      expect(anchor).not.toHaveAttribute(attribute);
    });
  });

  it('Should apply the id to the button too', () => {
    // `id` was destructured and only written on the anchor, so the button
    // lost it (#1448).
    const { container } = render(
      <DButtonIcon icon="X" aria-label="Ver" id="ver" />,
    );

    expect(container.querySelector('button')).toHaveAttribute('id', 'ver');
  });

  it('Should disable the button with the disabled prop', async () => {
    // The attribute was computed from `state` and `loading` only, so the
    // button still took focus and was not announced as disabled (#1448).
    const user = userEvent.setup();

    render(
      <>
        <button type="button">before</button>
        <DButtonIcon icon="X" aria-label="Cerrar" disabled />
      </>,
    );

    const button = screen.getByRole('button', { name: 'Cerrar' });
    expect(button).toBeDisabled();

    await user.tab();
    await user.tab();
    expect(button).not.toHaveFocus();
  });

  it.each([
    ['state', { state: 'disabled' as const }],
    ['loading', { loading: true }],
  ])('Should keep disabling the button with %s', (_name, props) => {
    render(<DButtonIcon icon="X" aria-label="Cerrar" {...props} />);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('Should keep the computed anchor attributes while loading', () => {
    const onClick = jest.fn();

    const { container } = render(
      <DButtonIcon
        icon="X"
        aria-label="Ver"
        href="/detalle"
        loading
        loadingAriaLabel="Cargando"
        dataAttributes={{ 'data-origin': 'card' }}
        onClick={onClick}
      />,
    );

    const anchor = container.querySelector('a') as HTMLAnchorElement;
    expect(anchor).toHaveAttribute('aria-label', 'Cargando');
    expect(anchor).toHaveAttribute('aria-disabled', 'true');
    expect(anchor).toHaveAttribute('data-origin', 'card');

    fireEvent.click(anchor);
    expect(onClick).not.toHaveBeenCalled();
  });

  // The component blocks the click when disabled, so it is the one that gets
  // to say so: this is its own state, not a prop being forwarded.
  it('Should keep the computed anchor state over a conflicting value', () => {
    const onClick = jest.fn();

    const { container } = render(
      <DButtonIcon
        icon="X"
        aria-label="Ver"
        href="/detalle"
        disabled
        aria-disabled={false}
        onClick={onClick}
      />,
    );

    const anchor = container.querySelector('a') as HTMLAnchorElement;
    expect(anchor).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(anchor);
    expect(onClick).not.toHaveBeenCalled();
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
        <DButtonIcon icon="check" />
      </DContextProvider>,
    );

    const icon = container.querySelector('.d-icon');
    expect(icon?.className).toContain('material-symbols-outlined');
    expect(icon).toHaveTextContent('check');
    expect(icon?.tagName).toBe('I');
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
        <DButtonIcon
          icon="Check"
          iconMaterialStyle={false}
          iconFamilyClass="bi"
          iconFamilyPrefix="bi-"
        />
      </DContextProvider>,
    );

    const icon = container.querySelector('.d-icon');
    expect(icon?.className).not.toContain('material-symbols-outlined');
    expect(icon?.querySelector('svg')).toBeInTheDocument();
  });

  describe('iconSize', () => {
    it('forwards iconSize to the icon on a button', () => {
      const { container } = render(
        <DButtonIcon icon="Download" size="lg" iconSize="2rem" aria-label="Descargar" />,
      );
      const icon = container.querySelector('button .d-icon') as HTMLElement;
      expect(icon.style.getPropertyValue('--bs-icon-component-size')).toBe('2rem');
    });

    it('forwards iconSize to the icon on a link', () => {
      const { container } = render(
        <DButtonIcon icon="Download" href="/descargas" iconSize="2rem" aria-label="Descargar" />,
      );
      const icon = container.querySelector('a .d-icon') as HTMLElement;
      expect(icon.style.getPropertyValue('--bs-icon-component-size')).toBe('2rem');
    });

    it('sets no icon size without iconSize, so the glyph follows the button', () => {
      const { container } = render(
        <DButtonIcon icon="Download" size="lg" aria-label="Descargar" />,
      );
      const icon = container.querySelector('.d-icon') as HTMLElement;
      expect(icon.style.getPropertyValue('--bs-icon-component-size')).toBe('');
    });
  });
});
