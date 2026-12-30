import type { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DDatePicker from './DDatePicker';

it('should render datepicker', () => {
  const props = {
    onChange: jest.fn(),
    id: 'datepicker',
  };

  const { container } = render(
    <DDatePicker {...props} />,
  );

  const input = container.querySelector('#datepicker');
  const button = container.querySelector('button[aria-label="open calendar"]');
  const icon = button?.querySelector('.d-icon');

  expect(input).toBeInTheDocument();
  expect(input).toHaveAttribute('type', 'text');
  expect(button).toBeInTheDocument();
  expect(icon).toBeInTheDocument();
  expect(icon?.querySelector('svg')).toBeInTheDocument();
});

describe('<DDatePicker /> field props', () => {
  it('should apply inputId to the field', () => {
    render(<DDatePicker inputLabel="Fecha" inputId="fecha" onChange={jest.fn()} />);

    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'fecha');
  });

  it('should describe the field with inputHint', () => {
    render(<DDatePicker inputLabel="Fecha" inputHint="Día hábil" onChange={jest.fn()} />);

    // DInput also references its icon wrapper, which adds no text of its own.
    expect(screen.getByRole('textbox'))
      .toHaveAccessibleDescription(expect.stringContaining('Día hábil'));
  });

  it('should expose invalid on the field', () => {
    render(<DDatePicker inputLabel="Fecha" invalid onChange={jest.fn()} />);

    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('should keep the label tied to the field', () => {
    render(<DDatePicker inputLabel="Fecha" inputId="fecha" onChange={jest.fn()} />);

    expect(screen.getByLabelText('Fecha')).toBe(screen.getByRole('textbox'));
  });

  it('should give two pickers without inputId different field ids', () => {
    render(
      <>
        <DDatePicker inputLabel="Desde" onChange={jest.fn()} />
        <DDatePicker inputLabel="Hasta" onChange={jest.fn()} />
      </>,
    );

    const [from, to] = screen.getAllByRole('textbox');
    expect(from.id).toBeTruthy();
    expect(to.id).toBeTruthy();
    expect(from.id).not.toBe(to.id);
  });

  it('should let inputId win over the id of react-datepicker', () => {
    // Both end up on the same input, so the specific one decides.
    render(
      <DDatePicker inputLabel="Fecha" id="del-picker" inputId="fecha" onChange={jest.fn()} />,
    );

    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'fecha');
  });

  it('should keep applying the id of react-datepicker without inputId', () => {
    render(<DDatePicker inputLabel="Fecha" id="del-picker" onChange={jest.fn()} />);

    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'del-picker');
  });

  it('should keep ariaDescribedBy and ariaInvalid working', () => {
    render(
      <>
        <span id="nota">Formato dd/mm/aaaa</span>
        <DDatePicker
          inputLabel="Fecha"
          ariaDescribedBy="nota"
          ariaInvalid="true"
          onChange={jest.fn()}
        />
      </>,
    );

    const field = screen.getByRole('textbox');
    expect(field).toHaveAttribute('aria-describedby', 'nota');
    expect(field).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('<DDatePicker /> header props', () => {
  async function openCalendar(props: ComponentProps<typeof DDatePicker>) {
    render(<DDatePicker inputLabel="Fecha" onChange={jest.fn()} {...props} />);
    await userEvent.setup().click(screen.getByRole('textbox'));
  }

  const headerButton = (name: string) => screen.getByRole('button', { name });

  it('should render iconHeaderPrev on the previous button', async () => {
    await openCalendar({ iconHeaderPrev: 'ArrowLeft' });

    expect(headerButton('decrease month').querySelector('.lucide-arrow-left')).toBeInTheDocument();
    // The other button keeps the icon of the context.
    expect(headerButton('increase month').querySelector('.lucide-chevron-right')).toBeInTheDocument();
  });

  it('should render iconHeaderNext on the next button', async () => {
    await openCalendar({ iconHeaderNext: 'ArrowRight' });

    expect(headerButton('increase month').querySelector('.lucide-arrow-right')).toBeInTheDocument();
    expect(headerButton('decrease month').querySelector('.lucide-chevron-left')).toBeInTheDocument();
  });

  it('should dress the header buttons with headerButtonVariant', async () => {
    await openCalendar({ headerButtonVariant: 'outline' });

    expect(headerButton('decrease month')).toHaveClass('btn-outline-primary');
    expect(headerButton('increase month')).toHaveClass('btn-outline-primary');
  });

  it('should dress the header buttons with headerButtonColor', async () => {
    await openCalendar({ headerButtonColor: 'secondary' });

    expect(headerButton('decrease month')).toHaveClass('btn-link-secondary');
    expect(headerButton('increase month')).toHaveClass('btn-link-secondary');
  });

  // The header renders a different branch per calendar, and each one draws its
  // own pair of buttons.
  it.each([
    ['day', {}, 'decrease month', 'increase month'],
    ['month', { showMonthYearPicker: true }, 'decrease month', 'increase month'],
    ['quarter', { showQuarterYearPicker: true }, 'decrease month', 'increase month'],
    ['year', { showYearPicker: true }, 'decrease year', 'increase year'],
  ])('should apply them in the %s calendar', async (_, picker, prev, next) => {
    await openCalendar({
      ...picker,
      iconHeaderPrev: 'ArrowLeft',
      iconHeaderNext: 'ArrowRight',
      headerButtonVariant: 'outline',
      headerButtonColor: 'secondary',
    });

    expect(headerButton(prev).querySelector('.lucide-arrow-left')).toBeInTheDocument();
    expect(headerButton(prev)).toHaveClass('btn-outline-secondary');
    expect(headerButton(next).querySelector('.lucide-arrow-right')).toBeInTheDocument();
    expect(headerButton(next)).toHaveClass('btn-outline-secondary');
  });

  it('should leave the header as it was without these props', async () => {
    await openCalendar({});

    const prev = headerButton('decrease month');
    const next = headerButton('increase month');
    expect(prev).toHaveClass('btn-link-primary');
    expect(next).toHaveClass('btn-link-primary');
    expect(prev.querySelector('.lucide-chevron-left')).toBeInTheDocument();
    expect(next.querySelector('.lucide-chevron-right')).toBeInTheDocument();
  });

  it('should show timeInputLabel next to the time field', async () => {
    await openCalendar({ showTimeInput: true, timeInputLabel: 'Hora' });

    expect(screen.getByText('Hora')).toBeInTheDocument();
  });
});

describe('<DDatePicker /> header aria labels', () => {
  it('should name the year buttons in the given language', () => {
    render(
      <DDatePicker
        onChange={jest.fn()}
        inputAriaLabel="Año"
        showYearPicker
        open
        headerPrevYearAriaLabel="Año anterior"
        headerNextYearAriaLabel="Año siguiente"
      />,
    );

    expect(screen.getByRole('button', { name: 'Año anterior' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Año siguiente' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'decrease year' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'increase year' })).not.toBeInTheDocument();
  });

  it('should keep the English names without the props', () => {
    render(
      <DDatePicker
        onChange={jest.fn()}
        inputAriaLabel="Year"
        showYearPicker
        open
      />,
    );

    expect(screen.getByRole('button', { name: 'decrease year' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'increase year' })).toBeInTheDocument();
  });
});
