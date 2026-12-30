/// <reference types="@testing-library/jest-dom" />

import { useState } from 'react';
import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DInput from './DInput';
import { DContextProvider } from '../../contexts';

describe('', () => {
  it('should render my component', () => {
    const input = {
      id: 'inputId',
      label: 'Label',
      value: 'Value',
      placeholder: 'Input',
    };

    const { container } = render(
      <DInput {...input} />,
    );

    expect(container).toMatchInlineSnapshot(`
    <div>
      <div>
        <label
          for="inputId"
        >
          Label
        </label>
        <div
          class="input-group"
        >
          <input
            class="form-control"
            id="inputId"
            placeholder="Input"
            value="Value"
          />
        </div>
      </div>
    </div>
    `);
  });

  it('renders the input with label', () => {
    render(
      <DInput
        label="Input label"
      />,
    );

    expect(screen.getByLabelText('Input label')).toBeInTheDocument();
  });

  it('renders the input with floating label', () => {
    render(
      <DInput
        label="Input label"
        floatingLabel
      />,
    );

    expect(screen.getByText('Input label')).toBeInTheDocument();
    expect(screen.getByLabelText('Input label').closest('.form-floating')).toBeInTheDocument();
  });

  it('renders hint text', () => {
    render(
      <DInput
        label="Input label"
        hint="Hint text"
      />,
    );

    expect(screen.getByText('Hint text')).toBeInTheDocument();
  });

  it('shows invalid state', () => {
    render(
      <DInput
        label="Input label"
        invalid
      />,
    );

    const input = screen.getByLabelText('Input label');
    expect(input).toHaveClass('is-invalid');
  });

  it('shows valid state', () => {
    render(
      <DInput
        label="Input label"
        valid
      />,
    );

    const input = screen.getByLabelText('Input label');
    expect(input).toHaveClass('is-valid');
  });

  it('calls onChange with input value', () => {
    const handleChange = jest.fn();

    render(
      <DInput
        label="Input label"
        onChange={handleChange}
      />,
    );

    fireEvent.change(screen.getByLabelText('Input label'), { target: { value: 'test' } });
    expect(handleChange).toHaveBeenCalledWith('test');
  });

  it('renders loading spinner when loading', () => {
    render(
      <DInput
        label="Input label"
        loading
      />,
    );

    const spinner = screen.getByTestId('loading-spinner');
    expect(spinner).toHaveAttribute('role', 'status');
    expect(spinner).toHaveTextContent('Loading...');
  });

  describe('loading no deshabilita el campo', () => {
    it('deja el input habilitado y lo marca con aria-busy', () => {
      render(
        <DInput
          label="Input label"
          loading
        />,
      );

      const input = screen.getByLabelText('Input label');
      expect(input).toBeEnabled();
      expect(input).toHaveAttribute('aria-busy', 'true');
    });

    it('no pone aria-busy cuando no está cargando', () => {
      render(<DInput label="Input label" />);

      expect(screen.getByLabelText('Input label')).not.toHaveAttribute('aria-busy');
    });

    it('`disabled` sí lo deshabilita, con o sin loading', () => {
      render(
        <DInput
          label="Input label"
          disabled
          loading
        />,
      );

      expect(screen.getByLabelText('Input label')).toBeDisabled();
    });

    it('acepta todas las teclas mientras la validación va y viene', async () => {
      // El caso del reporte: el consumidor enciende loading en cada cambio y lo
      // apaga más tarde. Con el input deshabilitado sólo llegaba la primera
      // tecla; el resto se perdía en mitad de la escritura.
      function ValidatingInput() {
        const [value, setValue] = useState('');
        const [loading, setLoading] = useState(false);
        return (
          <DInput
            label="Correo"
            value={value}
            loading={loading}
            onChange={(next) => {
              setValue(next);
              setLoading(true);
              setTimeout(() => setLoading(false), 600);
            }}
          />
        );
      }

      const user = userEvent.setup();
      render(<ValidatingInput />);
      const input = screen.getByLabelText('Correo');

      await user.type(input, 'hola@modyo.com');

      expect(input).toHaveValue('hola@modyo.com');
      expect(input).toBeEnabled();
    });
  });

  it('calls onIconStartClick when iconStart is clicked', () => {
    const handleIconClick = jest.fn();

    render(
      <DInput
        label="Input label"
        iconStart="Search"
        onIconStartClick={handleIconClick}
        value="query"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(handleIconClick).toHaveBeenCalledWith('query');
  });

  it('calls onIconEndClick when iconEnd is clicked', () => {
    const handleIconClick = jest.fn();

    render(
      <DInput
        label="Input label"
        iconEnd="X"
        onIconEndClick={handleIconClick}
        value="query"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'X' }));
    expect(handleIconClick).toHaveBeenCalledWith('query');
  });

  it('renders inputStart content', () => {
    render(
      <DInput
        label="Teléfono"
        inputStart={<span data-testid="input-start">+56</span>}
      />,
    );

    expect(screen.getByTestId('input-start')).toBeInTheDocument();
  });

  it('renders inputEnd content', () => {
    render(
      <DInput
        label="Teléfono"
        inputEnd={<span data-testid="input-end">CL</span>}
      />,
    );

    expect(screen.getByTestId('input-end')).toBeInTheDocument();
  });

  it('passes data-testid correctly via dataAttributes', () => {
    render(
      <DInput
        label="Prueba"
        dataAttributes={{ 'data-testid': 'custom-input' }}
      />,
    );

    expect(screen.getByTestId('custom-input')).toBeInTheDocument();
  });

  it('label is not provided', () => {
    const { container } = render(
      <DInput />,
    );

    expect(container.querySelector('label')).not.toBeInTheDocument();
  });

  it('calls onChange with input value when typing', () => {
    const handleChange = jest.fn();

    render(
      <DInput
        label="Input label"
        onChange={handleChange}
      />,
    );

    fireEvent.change(screen.getByLabelText('Input label'), {
      target: { value: 'new text' },
    });

    expect(handleChange).toHaveBeenCalledWith('new text');
  });

  it('calls onIconStartClick with current value when inputStart is clicked', async () => {
    const handleIconStartClick = jest.fn();

    render(
      <DInput
        label="Input label"
        value="value"
        onIconStartClick={handleIconStartClick}
        iconStartTabIndex={1}
        iconStart="Heart"
      />,
    );

    const iconStart = await screen.findByRole('button');
    fireEvent.click(iconStart);
    expect(handleIconStartClick).toHaveBeenCalledWith('value');
    expect(iconStart.tabIndex).toBe(1);
  });

  it('calls onIconEndClick with current value when inputEnd is clicked', async () => {
    const handleIconEndClick = jest.fn();

    render(
      <DInput
        label="Input label"
        value="value"
        onIconEndClick={handleIconEndClick}
        iconEnd="Heart"
      />,
    );

    const iconEnd = await screen.findByRole('button');
    fireEvent.click(iconEnd);
    expect(handleIconEndClick).toHaveBeenCalledWith('value');
  });

  it('falls back to context icon configuration when no icon family props are provided', () => {
    const { container } = render(
      <DContextProvider
        icon={{
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: true,
        }}
      >
        <DInput
          label="Input label"
          iconStart="search"
          iconEnd="heart"
        />
      </DContextProvider>,
    );

    const icons = container.querySelectorAll('.d-icon');
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => {
      expect(icon.className).toContain('material-symbols-outlined');
      expect(icon.tagName).toBe('I');
    });
    expect(icons[0]).toHaveTextContent('search');
    expect(icons[1]).toHaveTextContent('heart');
  });

  it('prioritizes local icon family props over context configuration', () => {
    const { container } = render(
      <DContextProvider
        icon={{
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: true,
        }}
      >
        <DInput
          label="Input label"
          iconStart="Search"
          iconStartMaterialStyle={false}
          iconStartFamilyClass="bi"
          iconStartFamilyPrefix="bi-"
          iconEnd="Heart"
          iconEndMaterialStyle={false}
          iconEndFamilyClass="bi"
          iconEndFamilyPrefix="bi-"
        />
      </DContextProvider>,
    );

    const icons = container.querySelectorAll('.d-icon');
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => {
      expect(icon.className).not.toContain('material-symbols-outlined');
      expect(icon.querySelector('svg')).toBeInTheDocument();
    });
  });
  it('renders a ReactNode label and keeps the explicit accessible name', () => {
    render(
      <DInput
        label={(
          <>
            Amount
            {' '}
            <a href="#help">What is this?</a>
          </>
        )}
        aria-label="Amount"
      />,
    );

    expect(screen.getByRole('link', { name: 'What is this?' })).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAccessibleName('Amount');
  });

  it('warns in development when a node label has no accessible name', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    render(<DInput label={<span>Amount</span>} />);

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('DInput'));
    warn.mockRestore();
  });

  it('renders a numeric label instead of dropping it as falsy', () => {
    const { container } = render(<DInput label={0} />);

    expect(container.querySelector('label')).toHaveTextContent('0');
    expect(screen.getByRole('textbox')).toHaveAccessibleName('0');
  });

  it('renders no label for an empty or absent one', () => {
    const { container, rerender } = render(<DInput label="" />);
    expect(container.querySelector('label')).not.toBeInTheDocument();

    rerender(<DInput />);
    expect(container.querySelector('label')).not.toBeInTheDocument();
  });

  it('renders no label for an iterable that renders nothing', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const empty: string[] = [];

    const { container } = render(<DInput label={empty.map((t) => t)} />);

    expect(container.querySelector('label')).not.toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  describe('aria-invalid', () => {
    it('exposes the invalid state to assistive technology', () => {
      render(<DInput id="monto" label="Monto" invalid />);
      expect(screen.getByRole('textbox', { name: 'Monto' })).toHaveAttribute('aria-invalid', 'true');
    });

    it('omits aria-invalid when the input is not invalid', () => {
      render(<DInput id="monto" label="Monto" valid />);
      expect(screen.getByRole('textbox', { name: 'Monto' })).not.toHaveAttribute('aria-invalid');
    });
  });
});

// #1445 — `aria-describedby` listed an id for the invalid/valid state, and no
// element ever carried it: the description pointed nowhere.
describe('<DInput /> aria-describedby', () => {
  const OPTIONS = [
    { invalid: true },
    { valid: true },
    { hint: 'Required' },
    { iconStart: 'Home' },
    { iconEnd: 'Check' },
    { loading: true },
    { inputStart: '$' },
    { inputEnd: 'kg' },
  ];

  // Every combination of the props above, built by folding each one into the
  // combinations seen so far.
  const COMBINATIONS = OPTIONS.reduce<Record<string, unknown>[]>(
    (combinations, option) => [
      ...combinations,
      ...combinations.map((combination) => ({ ...combination, ...option })),
    ],
    [{}],
  );

  const describedIds = (input: HTMLElement | null) => (
    input?.getAttribute('aria-describedby')?.split(' ').filter(Boolean) ?? []
  );

  it.each(COMBINATIONS.map((props) => [Object.keys(props).join(' + ') || 'nothing', props]))(
    'only references ids that exist: %s',
    (_, props) => {
      const { container } = render(<DInput id="field" label="Name" {...props} />);

      const missing = describedIds(container.querySelector('input'))
        .filter((id) => !document.getElementById(id));
      expect(missing).toEqual([]);
    },
  );

  it('does not set the attribute when there is nothing to reference', () => {
    const { container } = render(<DInput id="field" label="Name" invalid />);

    expect(container.querySelector('input')).not.toHaveAttribute('aria-describedby');
  });

  it('keeps the hint as the description of the field', () => {
    const { container } = render(<DInput id="field" label="Name" invalid hint="Required" />);

    expect(container.querySelector('input')).toHaveAccessibleDescription('Required');
  });
});
