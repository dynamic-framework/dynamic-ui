/// <reference types="@testing-library/jest-dom" />

import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DInputPin from '.';
import { DContextProvider } from '../../contexts';

describe('<DInputPin />', () => {
  describe('Rendering and Props', () => {
    it('should render my component', () => {
      const { container } = render(
        <DContextProvider>
          <DInputPin id="myPin" />
        </DContextProvider>,
      );
      expect(container).toMatchInlineSnapshot(`
        <div>
          <div
            class="d-input-pin"
          >
            <div
              class="d-input-pin-group"
              id="myPin"
            >
              <input
                aria-label="Pin character number 1 of 4"
                autocomplete="off"
                class="form-control"
                id="myPinPinIndex0"
                inputmode="text"
                maxlength="1"
                name="pin-0"
                required=""
                type="text"
                value=""
              />
              <input
                aria-label="Pin character number 2 of 4"
                autocomplete="off"
                class="form-control"
                id="myPinPinIndex1"
                inputmode="text"
                maxlength="1"
                name="pin-1"
                required=""
                type="text"
                value=""
              />
              <input
                aria-label="Pin character number 3 of 4"
                autocomplete="off"
                class="form-control"
                id="myPinPinIndex2"
                inputmode="text"
                maxlength="1"
                name="pin-2"
                required=""
                type="text"
                value=""
              />
              <input
                aria-label="Pin character number 4 of 4"
                autocomplete="off"
                class="form-control"
                id="myPinPinIndex3"
                inputmode="text"
                maxlength="1"
                name="pin-3"
                required=""
                type="text"
                value=""
              />
            </div>
          </div>
        </div>
      `);
    });

    it('derives the ids of the character inputs from the id prop', () => {
      render(
        <DContextProvider>
          <DInputPin id="myPin" label="Pin" characters={4} />
        </DContextProvider>,
      );

      expect(screen.getAllByRole('textbox').map((input) => input.id))
        .toEqual(['myPinPinIndex0', 'myPinPinIndex1', 'myPinPinIndex2', 'myPinPinIndex3']);
      expect(screen.getByText('Pin')).toHaveAttribute('for', 'myPinPinIndex0');
    });

    it('renders a different length based on prop', () => {
      render(
        <DContextProvider>
          <DInputPin characters={6} />
        </DContextProvider>,
      );
      const inputs = screen.getAllByRole('textbox');
      expect(inputs).toHaveLength(6);
    });

    it('renders as number type when prop is passed', () => {
      render(
        <DContextProvider>
          <DInputPin type="number" />
        </DContextProvider>,
      );
      const inputs = screen.getAllByRole('spinbutton');
      inputs.forEach((input) => {
        expect(input).toHaveAttribute('type', 'number');
      });
    });

    it('shows invalid state', () => {
      render(
        <DContextProvider>
          <DInputPin invalid />
        </DContextProvider>,
      );
      const inputs = screen.getAllByRole('textbox');
      inputs.forEach((input) => {
        expect(input).toHaveClass('is-invalid');
      });
    });
  });

  describe('loading no deshabilita los dígitos', () => {
    it('deja los inputs habilitados y marca el grupo con aria-busy', () => {
      render(
        <DContextProvider>
          <DInputPin id="myPin" loading />
        </DContextProvider>,
      );

      screen.getAllByRole('textbox').forEach((input) => expect(input).toBeEnabled());
      expect(document.getElementById('myPin')).toHaveAttribute('aria-busy', 'true');
    });

    it('acepta el pin completo mientras carga', async () => {
      const user = userEvent.setup();
      render(
        <DContextProvider>
          <DInputPin id="myPin" loading />
        </DContextProvider>,
      );

      // Deshabilitado no entraba ningún dígito y el foco no avanzaba.
      await user.type(screen.getAllByRole('textbox')[0], '1234');

      expect(screen.getAllByRole('textbox').map((i) => (i as HTMLInputElement).value))
        .toEqual(['1', '2', '3', '4']);
    });

    it('`disabled` sí los deshabilita, con o sin loading', () => {
      render(
        <DContextProvider>
          <DInputPin id="myPin" disabled loading />
        </DContextProvider>,
      );

      screen.getAllByRole('textbox').forEach((input) => expect(input).toBeDisabled());
    });
  });

  describe('with more than one instance', () => {
    it('does not repeat any id', () => {
      const { container } = render(
        <DContextProvider>
          <DInputPin />
          <DInputPin />
        </DContextProvider>,
      );

      const ids = Array.from(container.querySelectorAll('[id]'), (element) => element.id);
      expect(ids).not.toHaveLength(0);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('focuses its own first character input from each label', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <DContextProvider>
          <DInputPin label="New pin" />
          <DInputPin label="Confirmation" />
        </DContextProvider>,
      );

      await user.click(screen.getByText('Confirmation'));

      const [, second] = container.querySelectorAll<HTMLElement>('.d-input-pin');
      expect(second).toContainElement(document.activeElement as HTMLElement);
    });
  });

  describe('readOnly', () => {
    it('marks every character input as readonly and keeps them focusable', async () => {
      const user = userEvent.setup();
      render(
        <DContextProvider>
          <DInputPin readOnly />
        </DContextProvider>,
      );

      const inputs = screen.getAllByRole('textbox');
      inputs.forEach((input) => {
        expect(input).toHaveAttribute('readonly');
        expect(input).toBeEnabled();
      });

      await user.click(inputs[1]);
      expect(inputs[1]).toHaveFocus();
    });

    it('does not let the user type', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(
        <DContextProvider>
          <DInputPin readOnly onChange={handleChange} />
        </DContextProvider>,
      );

      const [first] = screen.getAllByRole('textbox');
      await user.type(first, '1');

      expect(first).toHaveValue('');
      expect(handleChange).not.toHaveBeenCalledWith('1');
    });

    it('keeps the value already entered when focusing, deleting or pasting', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      const { rerender } = render(
        <DContextProvider>
          <DInputPin onChange={handleChange} />
        </DContextProvider>,
      );

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], '1234');
      expect(handleChange).toHaveBeenLastCalledWith('1234');

      rerender(
        <DContextProvider>
          <DInputPin readOnly onChange={handleChange} />
        </DContextProvider>,
      );

      // Focus alone used to clear the character of the field being focused.
      await user.click(inputs[1]);
      await user.keyboard('{Backspace}');
      fireEvent.paste(inputs[1], { clipboardData: { getData: () => '9999' } });

      expect(inputs.map((input) => (input as HTMLInputElement).value))
        .toEqual(['1', '2', '3', '4']);
      expect(handleChange).toHaveBeenLastCalledWith('1234');
    });

    it('does not change the behaviour when it is not set', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(
        <DContextProvider>
          <DInputPin onChange={handleChange} />
        </DContextProvider>,
      );

      const inputs = screen.getAllByRole('textbox');
      inputs.forEach((input) => expect(input).not.toHaveAttribute('readonly'));

      await user.type(inputs[0], '12');

      expect(handleChange).toHaveBeenLastCalledWith('12');
    });
  });

  describe('Accessible name of each character', () => {
    it('should name every input with the whole phrase from inputAriaLabel', () => {
      // The default phrase is "<aria-label> N of M", whose word order is
      // English; another language needs to compose the whole thing.
      render(
        <DInputPin
          characters={3}
          inputAriaLabel={(index, total) => `Dígito ${index} de ${total}`}
        />,
      );

      const inputs = screen.getAllByRole('textbox');
      expect(inputs[0]).toHaveAccessibleName('Dígito 1 de 3');
      expect(inputs[2]).toHaveAccessibleName('Dígito 3 de 3');
    });

    it('should keep the English phrase without the prop', () => {
      render(<DInputPin characters={2} />);

      const inputs = screen.getAllByRole('textbox');
      expect(inputs[0]).toHaveAccessibleName('Pin character number 1 of 2');
      expect(inputs[1]).toHaveAccessibleName('Pin character number 2 of 2');
    });

    it('should let inputAriaLabel win over aria-label', () => {
      render(
        <DInputPin
          characters={2}
          aria-label="Pin character number"
          inputAriaLabel={(index, total) => `Dígito ${index} de ${total}`}
        />,
      );

      expect(screen.getAllByRole('textbox')[0]).toHaveAccessibleName('Dígito 1 de 2');
    });
  });

  describe('User Interaction', () => {
    it('handles typing and calls onChange with the complete value', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(
        <DContextProvider>
          <DInputPin onChange={handleChange} />
        </DContextProvider>,
      );

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], '1234');

      expect(inputs[0]).toHaveValue('1');
      expect(inputs[1]).toHaveValue('2');
      expect(inputs[2]).toHaveValue('3');
      expect(inputs[3]).toHaveValue('4');
      expect(handleChange).toHaveBeenLastCalledWith('1234');
    });

    it('handles backspace and updates value', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(
        <DContextProvider>
          <DInputPin onChange={handleChange} />
        </DContextProvider>,
      );

      const inputs = screen.getAllByRole('textbox');
      await user.type(inputs[0], '123');

      expect(handleChange).toHaveBeenLastCalledWith('123');

      await user.keyboard('{Backspace}');

      expect(inputs[2]).toHaveValue('');
      expect(handleChange).toHaveBeenLastCalledWith('12');
    });

    it('handles backspace on the first input correctly', async () => {
      const user = userEvent.setup();
      const handleChange = jest.fn();
      render(
        <DContextProvider>
          <DInputPin onChange={handleChange} />
        </DContextProvider>,
      );

      const inputs = screen.getAllByRole('textbox');
      const firstInput = inputs[0];

      await user.click(firstInput);
      await user.keyboard('1');

      await user.click(firstInput);
      expect(firstInput).toHaveFocus();

      await user.keyboard('{Backspace}');

      expect(firstInput).toHaveValue('');
      expect(handleChange).toHaveBeenLastCalledWith('');
    });

    it('blurs the input on wheel event', async () => {
      const user = userEvent.setup();
      render(
        <DContextProvider>
          <DInputPin />
        </DContextProvider>,
      );
      const inputs = screen.getAllByRole('textbox');
      const firstInput = inputs[0];

      await user.click(firstInput);
      expect(document.activeElement).toBe(firstInput);

      fireEvent.wheel(firstInput);

      expect(document.activeElement).not.toBe(firstInput);
    });

    describe('when pasting content', () => {
      it('handles pasting a numeric value', async () => {
        const user = userEvent.setup();
        const handleChange = jest.fn();
        render(
          <DContextProvider>
            <DInputPin onChange={handleChange} />
          </DContextProvider>,
        );

        const inputs = screen.getAllByRole('textbox');
        await user.click(inputs[0]);
        await user.paste('5678');

        expect(inputs[0]).toHaveValue('5');
        expect(inputs[1]).toHaveValue('6');
        expect(inputs[2]).toHaveValue('7');
        expect(inputs[3]).toHaveValue('8');
        expect(handleChange).toHaveBeenLastCalledWith('5678');
      });

      it('should filter out non-numeric characters if type is "number"', () => {
        const handleChange = jest.fn();
        render(
          <DContextProvider>
            <DInputPin onChange={handleChange} type="number" />
          </DContextProvider>,
        );
        const firstInput = screen.getAllByRole('spinbutton')[0];

        fireEvent.paste(firstInput, {
          clipboardData: { getData: () => 'abc123xyz' },
        });

        expect(handleChange).toHaveBeenLastCalledWith('123');
      });

      it('should not filter characters if type is "text"', () => {
        const handleChange = jest.fn();
        render(
          <DContextProvider>
            <DInputPin onChange={handleChange} type="text" />
          </DContextProvider>,
        );
        const firstInput = screen.getAllByRole('textbox')[0];

        fireEvent.paste(firstInput, {
          clipboardData: { getData: () => 'a1b2' },
        });

        expect(handleChange).toHaveBeenLastCalledWith('a1b2');
      });
    });
  });
});
