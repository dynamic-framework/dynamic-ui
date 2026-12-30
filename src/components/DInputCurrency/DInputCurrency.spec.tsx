import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DInputCurrency from '.';
import { DContextProvider } from '../../contexts';

function ControlledDInputCurrency({
  initialValue,
  minValue,
  maxValue,
  onChange,
}: {
  initialValue?: number;
  minValue?: number;
  maxValue?: number;
  onChange: (value?: number) => void;
}) {
  const [value, setValue] = useState<number | undefined>(initialValue);

  return (
    <DInputCurrency
      value={value}
      minValue={minValue}
      maxValue={maxValue}
      onChange={(newValue) => {
        setValue(newValue);
        onChange(newValue);
      }}
    />
  );
}

describe('<DInputCurrency />', () => {
  it('should render base currency', () => {
    const props = {
      id: 'currencyTest',
      label: 'labelTest',
      value: 0,
      placeholder: undefined,
    };

    const { container } = render(
      <DContextProvider>
        <DInputCurrency
          {...props}
        />
      </DContextProvider>,
    );

    expect(container).toMatchInlineSnapshot(`
      <div>
        <div>
          <label
            for="currencyTest"
          >
            labelTest
          </label>
          <div
            class="input-group"
          >
            <div
              class="input-group-text"
              id="currencyTestInputStart"
            >
              <span
                class="d-input-currency-symbol"
                slot="input-start"
              >
                $
              </span>
            </div>
            <input
              aria-describedby="currencyTestInputStart"
              class="form-control"
              id="currencyTest"
              inputmode="decimal"
              type="text"
              value="0.00"
            />
          </div>
        </div>
      </div>
    `);
  });

  it('renders with default currency symbol', () => {
    render(
      <DInputCurrency />,
    );

    expect(screen.getByText('$')).toBeInTheDocument();
  });

  it('renders with custom currency code', () => {
    render(
      <DInputCurrency currencyCode="€" />,
    );

    expect(screen.getByText('€')).toBeInTheDocument();
  });

  it('fires onChange with correct numeric value', () => {
    const handleChange = jest.fn();

    render(
      <DInputCurrency onChange={handleChange} />,
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '123.45' } });
    expect(handleChange).toHaveBeenCalledWith(123.45);
  });

  it('calls onFocus and onBlur handlers', () => {
    const handleFocus = jest.fn();
    const handleBlur = jest.fn();

    render(
      <DInputCurrency
        onFocus={handleFocus}
        onBlur={handleBlur}
        value={1234.56}
      />,
    );

    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.blur(input);
    expect(handleFocus).toHaveBeenCalled();
    expect(handleBlur).toHaveBeenCalled();

    expect(input).toHaveValue('1,234.56');
  });

  it('clamps the value to maxValue on blur', () => {
    const handleChange = jest.fn();

    render(
      <ControlledDInputCurrency
        initialValue={50}
        minValue={0}
        maxValue={100}
        onChange={handleChange}
      />,
    );

    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '500' } });
    fireEvent.blur(input);

    expect(handleChange).toHaveBeenLastCalledWith(100);
    expect(input).toHaveValue('100.00');
  });

  it('clamps the value to minValue on blur', () => {
    const handleChange = jest.fn();

    render(
      <ControlledDInputCurrency
        initialValue={50}
        minValue={0}
        maxValue={100}
        onChange={handleChange}
      />,
    );

    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '-20' } });
    fireEvent.blur(input);

    expect(handleChange).toHaveBeenLastCalledWith(0);
    expect(input).toHaveValue('0.00');
  });

  it('does not clamp the value when minValue/maxValue are not defined', () => {
    const handleChange = jest.fn();

    render(
      <ControlledDInputCurrency
        initialValue={50}
        onChange={handleChange}
      />,
    );

    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '999999' } });
    fireEvent.blur(input);

    expect(handleChange).toHaveBeenCalledWith(999999);
    expect(input).toHaveValue('999,999.00');
  });

  it('leaves invalid/valid state fully controlled by the consumer', () => {
    render(
      <DInputCurrency
        value={500}
        minValue={0}
        maxValue={100}
        invalid
      />,
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('is-invalid');
  });

  describe('clamp={false}', () => {
    it('keeps an out-of-range value and marks the input invalid', () => {
      const onChange = jest.fn();
      render(
        <DInputCurrency value={5000000} maxValue={3000000} clamp={false} onChange={onChange} />,
      );
      const input = screen.getByRole('textbox');
      expect(input).toHaveValue('5,000,000.00');
      expect(input).toHaveClass('is-invalid');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('drops the invalid state once the value is back in range', () => {
      const { rerender } = render(
        <DInputCurrency value={5000000} maxValue={3000000} clamp={false} />,
      );
      rerender(<DInputCurrency value={2000000} maxValue={3000000} clamp={false} />);
      expect(screen.getByRole('textbox')).not.toHaveClass('is-invalid');
      expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
    });

    it('does not render valid and invalid at the same time', () => {
      render(<DInputCurrency value={5000000} maxValue={3000000} clamp={false} valid />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('is-invalid');
      expect(input).not.toHaveClass('is-valid');
    });

    it('keeps valid once the value is back in range', () => {
      render(<DInputCurrency value={2000000} maxValue={3000000} clamp={false} valid />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('is-valid');
      expect(input).not.toHaveClass('is-invalid');
    });

    it('lets an explicit invalid prop win', () => {
      render(<DInputCurrency value={5000000} maxValue={3000000} clamp={false} invalid={false} />);
      expect(screen.getByRole('textbox')).not.toHaveClass('is-invalid');
    });
  });

  describe('without value (uncontrolled)', () => {
    it('keeps the typed amount on blur and shows it formatted', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<DInputCurrency label="Monto" onChange={onChange} />);

      const input = screen.getByLabelText('Monto');
      await user.type(input, '1500');
      await user.tab();

      expect(onChange).toHaveBeenLastCalledWith(1500);
      expect(input).toHaveValue('1,500.00');
    });

    it('empties the field when the amount is deleted', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<DInputCurrency label="Monto" onChange={onChange} />);

      const input = screen.getByLabelText('Monto');
      await user.type(input, '1500');
      await user.clear(input);
      await user.tab();

      expect(onChange).toHaveBeenLastCalledWith(undefined);
      expect(input).toHaveValue('');
    });

    it('clamps the typed amount on blur and reports it', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <DInputCurrency label="Monto" minValue={0} maxValue={100} onChange={onChange} />,
      );

      const input = screen.getByLabelText('Monto');
      await user.type(input, '500');
      await user.tab();

      expect(onChange).toHaveBeenLastCalledWith(100);
      expect(input).toHaveValue('100.00');
    });

    it('keeps an out-of-range amount and marks it invalid with clamp={false}', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <DInputCurrency
          label="Monto"
          maxValue={100}
          clamp={false}
          onChange={onChange}
        />,
      );

      const input = screen.getByLabelText('Monto');
      await user.type(input, '500');
      await user.tab();

      expect(onChange).toHaveBeenLastCalledWith(500);
      expect(input).toHaveValue('500.00');
      expect(input).toHaveClass('is-invalid');
    });
  });

  it('empties a controlled field when its value goes back to undefined', () => {
    const { rerender } = render(<DInputCurrency label="Monto" value={1500} />);
    const input = screen.getByLabelText('Monto');
    expect(input).toHaveValue('1,500.00');

    rerender(<DInputCurrency label="Monto" value={undefined} />);
    expect(input).toHaveValue('');
  });

  it('clamps a value above maxValue on mount and reports it through onChange', () => {
    const onChange = jest.fn();
    render(
      <ControlledDInputCurrency initialValue={5000000} maxValue={3000000} onChange={onChange} />,
    );
    expect(screen.getByRole('textbox')).toHaveValue('3,000,000.00');
    expect(onChange).toHaveBeenCalledWith(3000000);
  });
});
