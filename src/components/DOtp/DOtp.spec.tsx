import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DOtp from './DOtp';

describe('DOtp', () => {
  it('should render title, pin input and submit button', () => {
    render(<DOtp action={() => {}} />);

    expect(screen.getByText(
      'We will send you a 6-digit code to your associated phone number so you can continue with your request.',
    )).toBeInTheDocument();
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
    expect(screen.getByText('Authorize and continue')).toBeInTheDocument();
  });

  it('should call action when a complete otp is submitted', async () => {
    const user = userEvent.setup();
    const action = jest.fn();
    render(<DOtp action={action} />);

    const inputs = screen.getAllByRole('textbox');
    await user.type(inputs[0], '123456');
    await user.click(screen.getByText('Authorize and continue'));

    expect(action).toHaveBeenCalledTimes(1);
    expect(action).toHaveBeenCalledWith('123456');
  });

  it('should pass the corrected otp to action after editing a digit', async () => {
    const user = userEvent.setup();
    const action = jest.fn();
    render(<DOtp action={action} />);

    const inputs = screen.getAllByRole('textbox');
    await user.type(inputs[0], '123456');
    await user.clear(inputs[5]);
    await user.type(inputs[5], '9');
    await user.click(screen.getByText('Authorize and continue'));

    expect(action).toHaveBeenCalledWith('123459');
  });

  it('should show the invalid state and not call action when otp is too short', async () => {
    const user = userEvent.setup();
    const action = jest.fn();
    render(<DOtp action={action} />);

    const inputs = screen.getAllByRole('textbox');
    await user.type(inputs[0], '123');
    await user.click(screen.getByText('Authorize and continue'));

    expect(action).not.toHaveBeenCalled();
    expect(inputs[0]).toHaveClass('is-invalid');
    expect(screen.getByText('Invalid code, please try again.')).toBeInTheDocument();
  });

  it('should show the submit button as loading while action is pending, using the hook\'s internal isLoading', async () => {
    const user = userEvent.setup();
    let resolveAction: () => void = () => {};
    const action = jest.fn(() => new Promise<void>((resolve) => {
      resolveAction = resolve;
    }));
    render(<DOtp action={action} />);

    const inputs = screen.getAllByRole('textbox');
    await user.type(inputs[0], '123456');
    await user.click(screen.getByText('Authorize and continue'));

    const button = screen.getByRole('button', { name: 'Authorize and continue' });
    expect(button).toHaveAttribute('aria-busy', 'true');

    resolveAction();
    await waitFor(() => {
      expect(button).toHaveAttribute('aria-busy', 'false');
    });
  });

  // Regression test: DInputPin (uncontrolled) can re-notify onChange with
  // the same otp string across renders even without a new keystroke. This
  // must not clear an `invalid` state that a previous submit() just set.
  it('should keep showing the invalid state after a submit, even if DInputPin re-fires onChange', async () => {
    const user = userEvent.setup();
    const action = jest.fn();
    render(<DOtp action={action} />);

    const inputs = screen.getAllByRole('textbox');
    await user.type(inputs[0], '123');
    await user.click(screen.getByText('Authorize and continue'));

    // Give any pending effects (like DInputPin's onChange notification
    // effect) a chance to run before asserting the invalid state persists.
    await new Promise((resolve) => { setTimeout(resolve, 50); });

    expect(inputs[0]).toHaveClass('is-invalid');
    expect(screen.getByText('Invalid code, please try again.')).toBeInTheDocument();
  });
  describe('children', () => {
    it('should render them', () => {
      render(
        <DOtp action={() => {}}>
          <p>Sent to the phone ending in 1234</p>
        </DOtp>,
      );

      expect(screen.getByText('Sent to the phone ending in 1234')).toBeInTheDocument();
    });

    it('should render them after the fields and above the divider', () => {
      render(
        <DOtp action={() => {}}>
          <p>Sent to the phone ending in 1234</p>
        </DOtp>,
      );

      const own = screen.getByText('Sent to the phone ending in 1234');
      expect(own.parentElement).toHaveClass('d-otp-content');
      expect(own.previousElementSibling).toHaveClass('d-otp-fields');
      expect(own.nextElementSibling).toHaveClass('d-otp-divider');
    });

    it('should leave the content area untouched when there are none', () => {
      const { container } = render(<DOtp action={() => {}} />);

      const content = container.querySelector('.d-otp-content');
      expect(content).not.toBeNull();
      expect(Array.from(content?.children ?? [], (child) => child.className))
        .toEqual(['d-otp-fields', 'd-otp-divider', 'd-otp-footer']);
    });
  });

  describe('textos', () => {
    it('conserva los textos por defecto cuando texts es parcial', async () => {
      const user = userEvent.setup();
      render(<DOtp action={() => {}} texts={{ submit: 'Enviar' }} />);

      expect(screen.getByText('We will send you a 6-digit code to your associated phone number so you can continue with your request.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Resend' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Enviar' })).toBeInTheDocument();

      await user.click(screen.getByText('Enviar'));

      expect(screen.getByText('Invalid code, please try again.')).toBeInTheDocument();
    });

    it('no deja ningún botón sin etiqueta con un texts parcial', () => {
      render(<DOtp action={() => {}} texts={{ title: 'Solo el título' }} />);

      screen.getAllByRole('button').forEach((button) => {
        expect(button).toHaveAccessibleName();
      });
    });

    it('traduce la cuenta regresiva con texts.countdown', () => {
      render(
        <DOtp
          action={() => {}}
          seconds={15}
          texts={{ countdown: (secondsLeft) => `Reenviar en ${secondsLeft}s` }}
        />,
      );

      expect(screen.getByText('Reenviar en 15s')).toBeInTheDocument();
      expect(screen.queryByText(/Didn't get any code/)).not.toBeInTheDocument();
    });

    it('traduce el nombre de los campos con texts.pinAriaLabel', () => {
      render(
        <DOtp
          action={() => {}}
          otpSize={4}
          texts={{ pinAriaLabel: (index, total) => `Dígito ${index} de ${total}` }}
        />,
      );

      const fields = screen.getAllByRole('textbox');
      expect(fields[0]).toHaveAccessibleName('Dígito 1 de 4');
      expect(fields[3]).toHaveAccessibleName('Dígito 4 de 4');
    });

    it('conserva los textos en inglés de la cuenta regresiva y los campos sin esas props', () => {
      render(<DOtp action={() => {}} seconds={15} otpSize={2} />);

      expect(screen.getByText("Didn't get any code? Resend in: 15s")).toBeInTheDocument();
      expect(screen.getAllByRole('textbox')[0]).toHaveAccessibleName('Pin character number 1 of 2');
    });

    it('un texts completo sobrescribe todos los textos', () => {
      render(
        <DOtp
          action={() => {}}
          texts={{
            submit: 'Enviar',
            title: 'Título propio',
            resendText: 'Reenviar',
            invalidCode: 'Código inválido',
            contact: 'Contacto propio',
          }}
        />,
      );

      expect(screen.getByText('Título propio')).toBeInTheDocument();
      expect(screen.getByText('Contacto propio')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Reenviar' })).toBeInTheDocument();
      expect(screen.queryByText('We will send you a 6-digit code to your associated phone number so you can continue with your request.')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Resend' })).not.toBeInTheDocument();
    });
  });
});
