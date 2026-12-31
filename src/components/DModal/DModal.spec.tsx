/// <reference types="@testing-library/jest-dom" />

import { useEffect, useState } from 'react';
import {
  act,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DModal from '.';
import DBoxFile from '../DBoxFile';
import DTabs from '../DTabs';
import { DContextProvider } from '../../contexts/DContext';
import { useDPortalContext } from '../../contexts/DPortalContext';

const mockUseDContext = jest.fn(() => ({
  iconMap: {
    xLg: 'x-lg-icon',
  },
  icon: {
    familyClass: 'bi',
    familyPrefix: 'bi',
    materialStyle: false,
  },
}));

jest.mock('../../contexts', () => ({
  useDContext: () => mockUseDContext(),
}));

describe('<DModal />', () => {
  describe('Rendering and Props', () => {
    it('should render with header, body, and footer', () => {
      const { container } = render(
        <DModal name="myModal">
          <DModal.Header>Test Header</DModal.Header>
          <DModal.Body>Test Body</DModal.Body>
          <DModal.Footer>Test Footer</DModal.Footer>
        </DModal>,
      );

      expect(container).toMatchInlineSnapshot(`
        <div>
          <div
            aria-hidden="false"
            aria-labelledby="myModalLabel"
            aria-modal="true"
            class="modal portal show"
            id="myModal"
            role="dialog"
            style="opacity: 0; transform: scale(0.95);"
            tabindex="-1"
          >
            <div
              class="modal-dialog"
            >
              <div
                class="modal-content"
              >
                <div
                  class="modal-header"
                >
                  <div
                    id="myModalLabel"
                  >
                    Test Header
                  </div>
                </div>
                <div
                  class="d-modal-separator"
                />
                <div
                  class="modal-body"
                >
                  Test Body
                </div>
                <div
                  class="d-modal-separator"
                />
                <div
                  class="modal-footer"
                >
                  Test Footer
                </div>
              </div>
            </div>
          </div>
        </div>
      `);
    });

    it('should render a centered and large modal', () => {
      const { container } = render(<DModal name="test" centered size="lg" />);

      const dialog = container.querySelector('.modal-dialog');
      expect(dialog).toHaveClass('modal-dialog-centered');
      expect(dialog).toHaveClass('modal-lg');
    });

    it('should render with a static backdrop', () => {
      const { container } = render(<DModal name="test" staticBackdrop />);

      const modal = container.querySelector('.modal');
      expect(modal).toHaveAttribute('data-bs-backdrop', 'static');
    });

    it('should render a fullscreen modal', () => {
      const { container } = render(<DModal name="test" fullScreen />);

      const dialog = container.querySelector('.modal-dialog');
      expect(dialog).toHaveClass('modal-fullscreen');
    });

    it('should render a fullscreen modal from a specific breakpoint', () => {
      const { container } = render(<DModal name="test" fullScreen fullScreenFrom="md" />);

      const dialog = container.querySelector('.modal-dialog');
      expect(dialog).toHaveClass('modal-fullscreen-md-down');
    });
  });

  describe('<DModal.Header />', () => {
    it('should render a close button and call onClose when clicked', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      render(
        <DModal.Header showCloseButton onClose={handleClose}>
          Header
        </DModal.Header>,
      );

      const closeButton = screen.getByRole('button', { name: /Close/i });
      expect(closeButton).toBeInTheDocument();

      await user.click(closeButton);
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it('falls back to context icon configuration when no icon family props are provided', () => {
      mockUseDContext.mockReturnValueOnce({
        iconMap: {
          xLg: 'x-lg-icon',
        },
        icon: {
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: true,
        },
      });

      const { container } = render(
        <DModal.Header showCloseButton />,
      );

      const icon = container.querySelector('.d-icon');
      expect(icon?.className).toContain('material-symbols-outlined');
      expect(icon).toHaveTextContent('x-lg-icon');
      expect(icon?.tagName).toBe('I');
    });

    it('prioritizes local icon family props over context configuration', () => {
      mockUseDContext.mockReturnValueOnce({
        iconMap: {
          xLg: 'x-lg-icon',
        },
        icon: {
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: true,
        },
      });

      const { container } = render(
        <DModal.Header
          showCloseButton
          icon="X"
          iconMaterialStyle={false}
          iconFamilyClass="bi"
          iconFamilyPrefix="bi-"
        />,
      );

      const icon = container.querySelector('.d-icon');
      expect(icon?.className).not.toContain('material-symbols-outlined');
      expect(icon?.querySelector('svg')).toBeInTheDocument();
    });

    it('still honors the deprecated materialStyle prop', () => {
      mockUseDContext.mockReturnValueOnce({
        iconMap: {
          xLg: 'x-lg-icon',
        },
        icon: {
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: false,
        },
      });

      const { container } = render(
        <DModal.Header
          showCloseButton
          materialStyle
        />,
      );

      const icon = container.querySelector('.d-icon');
      expect(icon?.className).toContain('material-symbols-outlined');
      expect(icon).toHaveTextContent('x-lg-icon');
      expect(icon?.tagName).toBe('I');
    });

    it('prioritizes iconMaterialStyle over the deprecated materialStyle prop', () => {
      mockUseDContext.mockReturnValueOnce({
        iconMap: {
          xLg: 'X',
        },
        icon: {
          familyClass: 'material-symbols-outlined',
          familyPrefix: '',
          materialStyle: true,
        },
      });

      const { container } = render(
        <DModal.Header
          showCloseButton
          materialStyle
          iconMaterialStyle={false}
        />,
      );

      const icon = container.querySelector('.d-icon');
      expect(icon?.className).not.toContain('material-symbols-outlined');
      expect(icon?.querySelector('svg')).toBeInTheDocument();
    });
  });

  describe('<DModal.Body />', () => {
    it('should render children correctly', () => {
      render(<DModal.Body>Modal Body Content</DModal.Body>);
      expect(screen.getByText('Modal Body Content')).toBeInTheDocument();
    });
  });

  describe('<DModal.Header />', () => {
    it('should name the close button in the given language', () => {
      render(
        <DModal.Header showCloseButton closeAriaLabel="Cerrar">
          Header
        </DModal.Header>,
      );

      expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument();
    });

    it('should keep the English name without the prop', () => {
      render(<DModal.Header showCloseButton>Header</DModal.Header>);

      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });
  });

  describe('<DModal.Footer />', () => {
    it('should apply an action placement class', () => {
      const { container } = render(
        <DModal.Footer actionPlacement="end">
          Footer Content
        </DModal.Footer>,
      );

      const footer = container.querySelector('.modal-footer');
      expect(footer).toHaveClass('d-modal-action-end');
    });
  });
  describe('diálogo modal', () => {
    it('se anuncia como diálogo modal con el nombre del header', () => {
      render(
        <DModal name="myModal">
          <DModal.Header>Test Header</DModal.Header>
          <DModal.Body>Test Body</DModal.Body>
        </DModal>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Test Header' });
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(dialog).toHaveAttribute('aria-labelledby', 'myModalLabel');
    });

    it('respeta el id que el consumidor ya puso en el título, sin duplicarlo', () => {
      render(
        <DModal name="myModal">
          <DModal.Header>
            <span id="myModalLabel">Test Header</span>
          </DModal.Header>
          <DModal.Body>Test Body</DModal.Body>
        </DModal>,
      );

      expect(screen.getByRole('dialog', { name: 'Test Header' })).toBeInTheDocument();
      expect(document.querySelectorAll('[id="myModalLabel"]')).toHaveLength(1);
      expect(document.getElementById('myModalLabel')?.tagName).toBe('SPAN');
    });

    it('sigue al título cuando este pone o quita el id por su propio estado', async () => {
      const control: { setOwnLabel?: (value: boolean) => void } = {};
      function Title() {
        const [ownLabel, setOwnLabel] = useState(false);
        control.setOwnLabel = setOwnLabel;
        return <span id={ownLabel ? 'myModalLabel' : undefined}>Test Header</span>;
      }
      render(
        <DModal name="myModal">
          <DModal.Header><Title /></DModal.Header>
          <DModal.Body>Test Body</DModal.Body>
        </DModal>,
      );
      const labels = () => document.querySelectorAll('[id="myModalLabel"]');

      expect(labels()).toHaveLength(1);
      expect(labels()[0].tagName).toBe('DIV');

      act(() => control.setOwnLabel?.(true));
      await waitFor(() => expect(labels()[0].tagName).toBe('SPAN'));
      expect(labels()).toHaveLength(1);
      expect(screen.getByRole('dialog', { name: 'Test Header' })).toBeInTheDocument();

      act(() => control.setOwnLabel?.(false));
      await waitFor(() => expect(labels()[0]?.tagName).toBe('DIV'));
      expect(labels()).toHaveLength(1);
      expect(screen.getByRole('dialog', { name: 'Test Header' })).toBeInTheDocument();
    });

    it('usa ariaLabel como nombre cuando no hay título', () => {
      render(
        <DModal name="myModal" ariaLabel="Confirmación">
          <DModal.Body>Test Body</DModal.Body>
        </DModal>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Confirmación' });
      expect(dialog).toHaveAttribute('aria-label', 'Confirmación');
      expect(dialog).not.toHaveAttribute('aria-labelledby');
    });

    it('usa ariaLabelledby cuando el título vive fuera del header', () => {
      render(
        <DModal name="myModal" ariaLabelledby="externalTitle">
          <DModal.Header>Test Header</DModal.Header>
          <DModal.Body>
            <h2 id="externalTitle">Confirmar envío</h2>
          </DModal.Body>
        </DModal>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Confirmar envío' });
      expect(dialog).toHaveAttribute('aria-labelledby', 'externalTitle');
      expect(dialog).not.toHaveAttribute('aria-label');
      expect(document.getElementById('myModalLabel')).toBeNull();
    });

    it('vuelve al título del header cuando ariaLabelledby llega vacío', () => {
      render(
        <DModal name="myModal" ariaLabelledby="">
          <DModal.Header>Test Header</DModal.Header>
          <DModal.Body>Test Body</DModal.Body>
        </DModal>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Test Header' });
      expect(dialog).toHaveAttribute('aria-labelledby', 'myModalLabel');
    });

    it('ariaLabel tiene precedencia sobre ariaLabelledby', () => {
      render(
        <DModal name="myModal" ariaLabel="Confirmación" ariaLabelledby="externalTitle">
          <DModal.Body>
            <h2 id="externalTitle">Confirmar envío</h2>
          </DModal.Body>
        </DModal>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Confirmación' });
      expect(dialog).not.toHaveAttribute('aria-labelledby');
    });

    it('con el nombre ya declarado el header no se adjudica el id del diálogo', () => {
      render(
        <DModal name="myModal" ariaLabel="Confirmación">
          <DModal.Header>Test Header</DModal.Header>
          <DModal.Body>Test Body</DModal.Body>
        </DModal>,
      );

      expect(screen.getByRole('dialog', { name: 'Confirmación' })).toBeInTheDocument();
      expect(document.getElementById('myModalLabel')).toBeNull();
    });

    it('enfoca el contenedor al abrir', () => {
      render(
        <DModal name="myModal">
          <DModal.Header>Test Header</DModal.Header>
          <DModal.Body>Test Body</DModal.Body>
        </DModal>,
      );

      expect(screen.getByRole('dialog')).toHaveFocus();
    });

    it('no quita el foco a un hijo con autoFocus', () => {
      render(
        <DModal name="myModal">
          <DModal.Header>Test Header</DModal.Header>
          <DModal.Body>
            {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
            <input aria-label="Nombre" autoFocus />
          </DModal.Body>
        </DModal>,
      );

      expect(screen.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
    });

    describe('dentro de DContextProvider', () => {
      function ExampleModal() {
        const { closePortal } = useDPortalContext();
        return (
          <DModal name="exampleModal">
            <DModal.Header showCloseButton onClose={closePortal}>Test Header</DModal.Header>
            <DModal.Body>
              <button type="button">Primero</button>
              <button type="button">Último</button>
            </DModal.Body>
          </DModal>
        );
      }

      function EmptyExample() {
        return (
          <DModal name="exampleModalEmpty">
            <DModal.Header>Sin enfocables</DModal.Header>
            <DModal.Body>Solo texto</DModal.Body>
          </DModal>
        );
      }

      function HiddenInputExample() {
        return (
          <DModal name="exampleModalHiddenInput">
            <DModal.Header>Con input oculto</DModal.Header>
            <DModal.Body>
              <button type="button">Primero</button>
              <button type="button">Último</button>
              <input type="hidden" name="token" value="abc" />
            </DModal.Body>
          </DModal>
        );
      }

      function BoxFileExample() {
        return (
          <DModal name="exampleModalBoxFile">
            <DModal.Header>Con DBoxFile</DModal.Header>
            <DModal.Body>
              <button type="button">Primero</button>
              <DBoxFile accept={{ 'image/*': [] }}>Arrastra un archivo</DBoxFile>
            </DModal.Body>
          </DModal>
        );
      }

      // Solo la pestaña activa lleva tabindex="0": las inactivas no pueden ser
      // ni el primer ni el último candidato del bucle.
      function TabsExample() {
        return (
          <DModal name="exampleModalTabs">
            <DModal.Header>Con DTabs</DModal.Header>
            <DModal.Body>
              <DTabs
                options={[
                  { label: 'Tab 1', tab: 'tab1' },
                  { label: 'Tab 2', tab: 'tab2' },
                  { label: 'Tab 3', tab: 'tab3' },
                ]}
                defaultSelected="tab2"
              />
            </DModal.Body>
          </DModal>
        );
      }

      type Portals = {
        example: undefined;
        empty: undefined;
        hiddenInput: undefined;
        boxFile: undefined;
        tabs: undefined;
      };

      function Opener({ portal = 'example' }: { portal?: keyof Portals }) {
        const { openPortal } = useDPortalContext<Portals>();
        return <button type="button" onClick={() => openPortal(portal, undefined)}>Abrir</button>;
      }

      async function openModal(portal: keyof Portals = 'example') {
        const user = userEvent.setup();
        render(
          <DContextProvider
            availablePortals={{
              example: ExampleModal,
              empty: EmptyExample,
              hiddenInput: HiddenInputExample,
              boxFile: BoxFileExample,
              tabs: TabsExample,
            }}
          >
            <Opener portal={portal} />
          </DContextProvider>,
        );
        await user.click(screen.getByRole('button', { name: 'Abrir' }));
        const dialog = await screen.findByRole('dialog');
        return { user, dialog };
      }

      it('al abrir, el foco está dentro del diálogo', async () => {
        const { dialog } = await openModal();

        expect(dialog).toHaveFocus();
        expect(dialog).toContainElement(document.activeElement as HTMLElement);
      });

      it('al abrir, Tab va al primer enfocable', async () => {
        const { user } = await openModal();

        await user.tab();
        expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
      });

      it('al abrir, Shift+Tab va al último enfocable', async () => {
        const { user } = await openModal();

        await user.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'Último' })).toHaveFocus();
      });

      it('el bucle de Tab vuelve del último al primero y del primero al último', async () => {
        const { user } = await openModal();
        const first = screen.getByRole('button', { name: 'Close' });
        const last = screen.getByRole('button', { name: 'Último' });

        last.focus();
        await user.tab();
        expect(first).toHaveFocus();
        await user.tab({ shift: true });
        expect(last).toHaveFocus();
      });

      describe.each([
        [
          'un input type="hidden" al final',
          'hiddenInput' as const,
          () => screen.getByRole('button', { name: 'Primero' }),
          () => screen.getByRole('button', { name: 'Último' }),
        ],
        [
          'un DBoxFile al final',
          'boxFile' as const,
          () => screen.getByRole('button', { name: 'Primero' }),
          () => document.querySelector<HTMLElement>('.d-box-file-dropzone') as HTMLElement,
        ],
        [
          'un DTabs con la pestaña del medio activa',
          'tabs' as const,
          () => screen.getByRole('tab', { name: 'Tab 2' }),
          () => screen.getByRole('tab', { name: 'Tab 2' }),
        ],
      ])('con %s', (_, portal, getFirst, getLast) => {
        it('al abrir, Tab va al primero y Shift+Tab al último enfocable', async () => {
          const { user, dialog } = await openModal(portal);

          await user.tab();
          expect(getFirst()).toHaveFocus();
          dialog.focus();
          await user.tab({ shift: true });
          expect(getLast()).toHaveFocus();
        });

        it('el bucle va del último al primero y del primero al último', async () => {
          const { user, dialog } = await openModal(portal);
          const first = getFirst();
          const last = getLast();

          last.focus();
          await user.tab();
          expect(first).toHaveFocus();
          await user.tab({ shift: true });
          expect(last).toHaveFocus();
          expect(dialog).toContainElement(document.activeElement as HTMLElement);
        });
      });

      it('un diálogo sin enfocables conserva el foco con Tab y con Shift+Tab', async () => {
        const { user, dialog } = await openModal('empty');

        expect(dialog).toHaveFocus();
        await expect(user.tab()).resolves.toBeUndefined();
        expect(dialog).toHaveFocus();
        await expect(user.tab({ shift: true })).resolves.toBeUndefined();
        expect(dialog).toHaveFocus();
      });
    });
  });

  // #1416 — el diálogo declaraba `aria-labelledby` siempre: sin header ese id
  // no existía y con un header sin título apuntaba a un contenedor vacío, así
  // que el lector anunciaba un diálogo sin nombre.
  describe('nombre accesible', () => {
    const dialog = () => screen.getByRole('dialog');

    it('no declara aria-labelledby sin header', () => {
      render(
        <DModal name="myDialog">
          <DModal.Body>Cuerpo</DModal.Body>
        </DModal>,
      );

      expect(dialog()).not.toHaveAttribute('aria-labelledby');
      expect(dialog()).not.toHaveAttribute('aria-label');
    });

    it('no declara aria-labelledby con un header que solo cierra', () => {
      render(
        <DModal name="myDialog">
          <DModal.Header showCloseButton onClose={jest.fn()} />
          <DModal.Body>Cuerpo</DModal.Body>
        </DModal>,
      );

      expect(dialog()).not.toHaveAttribute('aria-labelledby');
    });

    it('nombra el diálogo con el título del header, sin ids a mano', () => {
      render(
        <DModal name="myDialog">
          <DModal.Header>Mi título</DModal.Header>
          <DModal.Body>Cuerpo</DModal.Body>
        </DModal>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
      expect(dialog()).toHaveAccessibleName('Mi título');
    });

    it('vuelve a quedar sin aria-labelledby si el título desaparece', async () => {
      const { rerender } = render(
        <DModal name="myDialog">
          <DModal.Header>Mi título</DModal.Header>
        </DModal>,
      );
      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');

      rerender(
        <DModal name="myDialog">
          <DModal.Header showCloseButton onClose={jest.fn()} />
        </DModal>,
      );

      // El título que se va lo ve el observer, no el render.
      await waitFor(() => expect(dialog()).not.toHaveAttribute('aria-labelledby'));
    });

    it('nombra el diálogo con un título en el cuerpo, sin header', () => {
      // Un consumidor que no quiere header pone el id donde le convenga: el
      // diálogo toma ese título igual, que es como funcionaba antes de #1416.
      render(
        <DModal name="myDialog">
          <DModal.Body>
            <h2 id="myDialogLabel">Título en el cuerpo</h2>
          </DModal.Body>
        </DModal>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
      expect(dialog()).toHaveAccessibleName('Título en el cuerpo');
    });

    it('toma el título que llega después de abrir', async () => {
      function LateTitle() {
        const [ready, setReady] = useState(false);
        useEffect(() => { setReady(true); }, []);
        return (
          <DModal name="myDialog">
            <DModal.Body>
              {ready && <h2 id="myDialogLabel">Título tardío</h2>}
            </DModal.Body>
          </DModal>
        );
      }
      render(<LateTitle />);

      await waitFor(() => expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel'));
      expect(dialog()).toHaveAccessibleName('Título tardío');
    });

    // Un título puede nombrar sin texto: su propio `aria-label`, o el `alt` de
    // la imagen que lo compone. Mirar solo el texto lo daría por vacío.
    it('toma un título que nombra con aria-label, sin texto', () => {
      render(
        <DModal name="myDialog">
          <DModal.Body>
            {/* Sin texto a propósito: el nombre lo da su aria-label. */}
            {/* eslint-disable-next-line jsx-a11y/heading-has-content */}
            <h2 id="myDialogLabel" aria-label="Ajustes" />
          </DModal.Body>
        </DModal>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
      expect(dialog()).toHaveAccessibleName('Ajustes');
    });

    it('toma un título compuesto por una imagen con alt', () => {
      render(
        <DModal name="myDialog">
          <DModal.Body>
            <span id="myDialogLabel"><img src="/logo.svg" alt="Ajustes" /></span>
          </DModal.Body>
        </DModal>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
    });

    // `hasLabelContent` da por bueno cualquier elemento, también uno que
    // renderiza nada: el header se adjudicaría el id sobre un contenedor vacío.
    it('no declara aria-labelledby con un título que renderiza nada', () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      function EmptyTitle() {
        return null;
      }

      render(
        <DModal name="emptyTitleDialog">
          <DModal.Header><EmptyTitle /></DModal.Header>
          <DModal.Body>Cuerpo</DModal.Body>
        </DModal>,
      );

      expect(dialog()).not.toHaveAttribute('aria-labelledby');
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('has no accessible name'));
      warn.mockRestore();
    });

    it('deja de declararlo si el título del header se vacía', async () => {
      function ShrinkingTitle() {
        const [titled, setTitled] = useState(true);
        return (
          <>
            <button type="button" onClick={() => setTitled(false)}>Vaciar</button>
            <DModal name="myDialog">
              <DModal.Header>{titled ? 'Mi título' : null}</DModal.Header>
            </DModal>
          </>
        );
      }
      render(<ShrinkingTitle />);
      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');

      await userEvent.setup().click(screen.getByText('Vaciar'));

      await waitFor(() => expect(dialog()).not.toHaveAttribute('aria-labelledby'));
    });

    // El header que pasa de vacío a tener título tiene que llevar el id en ese
    // mismo commit: si lo tomara en un efecto, el diálogo ya habría mirado.
    it('nombra el diálogo cuando el header pasa de vacío a tener título', async () => {
      function Growing() {
        const [titled, setTitled] = useState(false);
        return (
          <>
            <button type="button" onClick={() => setTitled(true)}>Titular</button>
            <DModal name="myDialog">
              <DModal.Header showCloseButton>{titled ? 'Ajustes' : null}</DModal.Header>
            </DModal>
          </>
        );
      }
      render(<Growing />);
      expect(dialog()).not.toHaveAttribute('aria-labelledby');

      await userEvent.setup().click(screen.getByText('Titular'));

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
      expect(dialog()).toHaveAccessibleName('Ajustes');
    });

    // El nombre del contenedor se compone con el de sus descendientes, no solo
    // con su texto.
    it('nombra el diálogo con un título del header que nombra por aria-label', () => {
      render(
        <DModal name="myDialog">
          {/* eslint-disable-next-line jsx-a11y/heading-has-content */}
          <DModal.Header><h2 aria-label="Ajustes" /></DModal.Header>
        </DModal>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
    });

    // Un `aria-labelledby` dentro de otro no se sigue: el nombre quedaría vacío.
    it('no toma un título vacío que apunta a otro con aria-labelledby', () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <>
          <h2 id="otroTitulo">Otro título</h2>
          <DModal name="nestedLabelledby">
            <DModal.Body>
              {/* eslint-disable-next-line jsx-a11y/heading-has-content */}
              <h2 id="nestedLabelledbyLabel" aria-labelledby="otroTitulo" />
            </DModal.Body>
          </DModal>
        </>,
      );

      expect(dialog()).not.toHaveAttribute('aria-labelledby');
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('has no accessible name'));
      warn.mockRestore();
    });

    // El título puede llegar de una consulta, dentro de un hijo del header que
    // se actualiza solo: el diálogo no re-renderiza con él.
    it('toma el título que llega dentro de un hijo del header', async () => {
      function LateTitle() {
        const [title, setTitle] = useState('');
        useEffect(() => { setTitle('Tarde'); }, []);
        return title ? <h5>{title}</h5> : null;
      }
      render(
        <DModal name="myDialog">
          <DModal.Header><LateTitle /></DModal.Header>
        </DModal>,
      );

      await waitFor(() => expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel'));
      expect(dialog()).toHaveAccessibleName('Tarde');
    });

    // jsdom no calcula el nombre desde un `title` descendiente; el navegador sí.
    it('toma un título que nombra con el atributo title nativo', () => {
      render(
        <DModal name="myDialog">
          <DModal.Header><span title="Ajustes" /></DModal.Header>
        </DModal>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
    });

    it('toma el atributo title que llega después de abrir', async () => {
      render(
        <DModal name="myDialog">
          <DModal.Header><span data-testid="title" /></DModal.Header>
        </DModal>,
      );
      expect(dialog()).not.toHaveAttribute('aria-labelledby');

      screen.getByTestId('title').setAttribute('title', 'Tarde');

      await waitFor(() => expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel'));
    });

    it('nombra el diálogo con ariaLabel, sin header', () => {
      render(
        <DModal name="myDialog" ariaLabel="Mi diálogo">
          <DModal.Body>Cuerpo</DModal.Body>
        </DModal>,
      );

      expect(dialog()).toHaveAccessibleName('Mi diálogo');
      expect(dialog()).not.toHaveAttribute('aria-labelledby');
    });

    it('respeta ariaLabelledby con el título fuera del header', () => {
      render(
        <>
          <h2 id="tituloExterno">Título externo</h2>
          <DModal name="myDialog" ariaLabelledby="tituloExterno">
            <DModal.Body>Cuerpo</DModal.Body>
          </DModal>
        </>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'tituloExterno');
      expect(dialog()).toHaveAccessibleName('Título externo');
    });

    it('avisa una vez cuando el diálogo abre sin nombre, y no cuando lo tiene', async () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      // El aviso espera un microtask, para no adelantarse al título que el
      // header registra en su efecto de capa.
      const settle = () => act(async () => {});

      render(<DModal name="sinNombre"><DModal.Body>Cuerpo</DModal.Body></DModal>);
      await settle();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('has no accessible name');

      render(<DModal name="conTitulo"><DModal.Header>Título</DModal.Header></DModal>);
      render(<DModal name="conCuerpo"><DModal.Body><h2 id="conCuerpoLabel">T</h2></DModal.Body></DModal>);
      render(<DModal name="conAriaLabel" ariaLabel="Nombre" />);
      await settle();
      expect(warn).toHaveBeenCalledTimes(1);

      warn.mockRestore();
    });
  });
});
