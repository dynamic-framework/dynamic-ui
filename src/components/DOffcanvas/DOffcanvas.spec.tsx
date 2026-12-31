/// <reference types="@testing-library/jest-dom" />

import { useEffect, useState } from 'react';
import {
  act,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DOffcanvas from '.';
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

// Matches the DS default Bootstrap breakpoints, so `DContextProvider`'s
// `useLayoutEffect` (which reads `--bs-breakpoint-*` CSS variables) resolves
// the same breakpoints used in a real browser.
jest.mock('../../utils/getCssVariable', () => ({
  __esModule: true,
  default: (name: string) => {
    if (name.includes('xxl')) return '1400px';
    if (name.includes('xl')) return '1200px';
    if (name.includes('lg')) return '992px';
    if (name.includes('md')) return '768px';
    if (name.includes('sm')) return '576px';
    if (name.includes('xs')) return '0px';
    return '';
  },
}));

const BREAKPOINTS_WIDTH: Record<string, number> = {
  xs: 0, sm: 576, md: 768, lg: 992, xl: 1200, xxl: 1400,
};

// Simulates a real viewport width against `(min-width: <n>px)` media queries,
// so `useMediaBreakpointUp`/`useResponsiveProp` resolve the same way they
// would in a real browser at that width.
let currentViewportWidth = 0;

beforeAll(() => {
  window.matchMedia = jest.fn((query: string) => {
    const match = /min-width:\s*(\d+)px/.exec(query);
    const breakpointPx = match ? Number(match[1]) : 0;
    return {
      matches: currentViewportWidth >= breakpointPx,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    } as unknown as MediaQueryList;
  });
});

beforeEach(() => {
  currentViewportWidth = 0;
});

describe('<DOffcanvas />', () => {
  describe('Rendering and Props', () => {
    it('should render with header, body, and footer', () => {
      const { container } = render(
        <DOffcanvas name="myOffcanvas">
          <DOffcanvas.Header>Test Header</DOffcanvas.Header>
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
          <DOffcanvas.Footer>Test Footer</DOffcanvas.Footer>
        </DOffcanvas>,
      );

      expect(container).toMatchInlineSnapshot(`
        <div>
          <div
            aria-hidden="false"
            aria-labelledby="myOffcanvasLabel"
            aria-modal="true"
            class="offcanvas portal show offcanvas-end"
            id="myOffcanvas"
            role="dialog"
            style="transition: none; transform: translateX(100%);"
            tabindex="-1"
          >
            <div
              class="offcanvas-header"
            >
              <div
                id="myOffcanvasLabel"
              >
                Test Header
              </div>
            </div>
            <div
              class="d-offcanvas-separator"
            />
            <div
              class="offcanvas-body"
            >
              Test Body
            </div>
            <div
              class="d-offcanvas-separator"
            />
            <div
              class="d-offcanvas-footer"
            >
              Test Footer
            </div>
          </div>
        </div>
      `);
    });

    it.each([
      ['start', 'offcanvas-start'],
      ['top', 'offcanvas-top'],
      ['bottom', 'offcanvas-bottom'],
    ])('should render on position %s', (position, expectedClass) => {
      const { container } = render(<DOffcanvas name="test" openFrom={position as 'start' | 'top' | 'bottom'} />);
      expect(container.firstChild).toHaveClass(expectedClass);
    });

    it('should render with a static backdrop', () => {
      const { container } = render(<DOffcanvas name="test" staticBackdrop />);
      expect(container.firstChild).toHaveAttribute('data-bs-backdrop', 'static');
    });

    it('should resolve responsive openFrom based on the current breakpoint', () => {
      currentViewportWidth = BREAKPOINTS_WIDTH.lg;
      const { container } = render(
        <DContextProvider>
          <DOffcanvas name="test" openFrom={{ xs: 'bottom', md: 'end', lg: 'top' }} />
        </DContextProvider>,
      );
      expect(container.firstChild).toHaveClass('offcanvas-top');
      expect(container.firstChild).not.toHaveClass('offcanvas-bottom');
      expect(container.firstChild).not.toHaveClass('offcanvas-end');
    });

    it('should fall back to "end" when no breakpoint in the responsive openFrom object matches', () => {
      currentViewportWidth = BREAKPOINTS_WIDTH.xs;
      const { container } = render(
        <DContextProvider>
          <DOffcanvas name="test" openFrom={{ md: 'top', lg: 'start' }} />
        </DContextProvider>,
      );
      expect(container.firstChild).toHaveClass('offcanvas-end');
    });

    it('should inject --bs-offcanvas-width/height CSS variables when width/height are provided', () => {
      const { container } = render(
        <DOffcanvas name="test" openFrom="end" width="320px" height="50vh" />,
      );
      expect(container.firstChild).toHaveStyle({
        '--bs-offcanvas-width': '320px',
        '--bs-offcanvas-height': '50vh',
      });
    });

    it('should resolve responsive width/height based on the current breakpoint', () => {
      currentViewportWidth = BREAKPOINTS_WIDTH.md;
      const { container } = render(
        <DContextProvider>
          <DOffcanvas
            name="test"
            openFrom="end"
            width={{ xs: '100%', md: '320px' }}
          />
        </DContextProvider>,
      );
      expect(container.firstChild).toHaveStyle({ '--bs-offcanvas-width': '320px' });
    });

    it('should not set --bs-offcanvas-width/height when width/height are not provided', () => {
      const { container } = render(<DOffcanvas name="test" openFrom="end" />);
      expect(container.firstChild).not.toHaveStyle({ '--bs-offcanvas-width': '400px' });
    });

    it('should render a scrollable offcanvas', () => {
      const { container } = render(<DOffcanvas name="test" scrollable />);
      expect(container.firstChild).toHaveAttribute('data-bs-scroll', 'true');
    });
  });

  describe('<DOffcanvas.Header />', () => {
    it('should render a close button and call onClose when clicked', async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      render(
        <DOffcanvas.Header showCloseButton onClose={handleClose}>
          Header
        </DOffcanvas.Header>,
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
        <DOffcanvas.Header showCloseButton />,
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
        <DOffcanvas.Header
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
        <DOffcanvas.Header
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
        <DOffcanvas.Header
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

  describe('<DOffcanvas.Body />', () => {
    it('should render children correctly', () => {
      render(<DOffcanvas.Body>Offcanvas Body Content</DOffcanvas.Body>);
      expect(screen.getByText('Offcanvas Body Content')).toBeInTheDocument();
    });
  });

  describe('<DOffcanvas.Header />', () => {
    it('should name the close button in the given language', () => {
      render(
        <DOffcanvas.Header showCloseButton closeAriaLabel="Cerrar">
          Header
        </DOffcanvas.Header>,
      );

      expect(screen.getByRole('button', { name: 'Cerrar' })).toBeInTheDocument();
    });

    it('should keep the English name without the prop', () => {
      render(<DOffcanvas.Header showCloseButton>Header</DOffcanvas.Header>);

      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });
  });

  describe('<DOffcanvas.Footer />', () => {
    it('should apply an action placement class', () => {
      const { container } = render(
        <DOffcanvas.Footer actionPlacement="start">
          Footer Content
        </DOffcanvas.Footer>,
      );

      const footer = container.querySelector('.d-offcanvas-footer');
      expect(footer).toHaveClass('d-offcanvas-action-start');
    });
  });
  describe('diálogo modal', () => {
    it('se anuncia como diálogo modal con el nombre del header', () => {
      render(
        <DOffcanvas name="myOffcanvas">
          <DOffcanvas.Header>Test Header</DOffcanvas.Header>
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        </DOffcanvas>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Test Header' });
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(dialog).toHaveAttribute('aria-labelledby', 'myOffcanvasLabel');
    });

    it('respeta el id que el consumidor ya puso en el título, sin duplicarlo', () => {
      render(
        <DOffcanvas name="myOffcanvas">
          <DOffcanvas.Header>
            <span id="myOffcanvasLabel">Test Header</span>
          </DOffcanvas.Header>
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(screen.getByRole('dialog', { name: 'Test Header' })).toBeInTheDocument();
      expect(document.querySelectorAll('[id="myOffcanvasLabel"]')).toHaveLength(1);
      expect(document.getElementById('myOffcanvasLabel')?.tagName).toBe('SPAN');
    });

    it('sigue al título cuando este pone o quita el id por su propio estado', async () => {
      const control: { setOwnLabel?: (value: boolean) => void } = {};
      function Title() {
        const [ownLabel, setOwnLabel] = useState(false);
        control.setOwnLabel = setOwnLabel;
        return <span id={ownLabel ? 'myOffcanvasLabel' : undefined}>Test Header</span>;
      }
      render(
        <DOffcanvas name="myOffcanvas">
          <DOffcanvas.Header><Title /></DOffcanvas.Header>
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        </DOffcanvas>,
      );
      const labels = () => document.querySelectorAll('[id="myOffcanvasLabel"]');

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
        <DOffcanvas name="myOffcanvas" ariaLabel="Filtros">
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        </DOffcanvas>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Filtros' });
      expect(dialog).toHaveAttribute('aria-label', 'Filtros');
      expect(dialog).not.toHaveAttribute('aria-labelledby');
    });

    it('usa ariaLabelledby cuando el título vive fuera del header', () => {
      render(
        <DOffcanvas name="myOffcanvas" ariaLabelledby="externalTitle">
          <DOffcanvas.Header>Test Header</DOffcanvas.Header>
          <DOffcanvas.Body>
            <h2 id="externalTitle">Filtrar resultados</h2>
          </DOffcanvas.Body>
        </DOffcanvas>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Filtrar resultados' });
      expect(dialog).toHaveAttribute('aria-labelledby', 'externalTitle');
      expect(dialog).not.toHaveAttribute('aria-label');
      expect(document.getElementById('myOffcanvasLabel')).toBeNull();
    });

    it('vuelve al título del header cuando ariaLabelledby llega vacío', () => {
      render(
        <DOffcanvas name="myOffcanvas" ariaLabelledby="">
          <DOffcanvas.Header>Test Header</DOffcanvas.Header>
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        </DOffcanvas>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Test Header' });
      expect(dialog).toHaveAttribute('aria-labelledby', 'myOffcanvasLabel');
    });

    it('ariaLabel tiene precedencia sobre ariaLabelledby', () => {
      render(
        <DOffcanvas name="myOffcanvas" ariaLabel="Filtros" ariaLabelledby="externalTitle">
          <DOffcanvas.Body>
            <h2 id="externalTitle">Filtrar resultados</h2>
          </DOffcanvas.Body>
        </DOffcanvas>,
      );

      const dialog = screen.getByRole('dialog', { name: 'Filtros' });
      expect(dialog).not.toHaveAttribute('aria-labelledby');
    });

    it('con el nombre ya declarado el header no se adjudica el id del diálogo', () => {
      render(
        <DOffcanvas name="myOffcanvas" ariaLabel="Filtros">
          <DOffcanvas.Header>Test Header</DOffcanvas.Header>
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(screen.getByRole('dialog', { name: 'Filtros' })).toBeInTheDocument();
      expect(document.getElementById('myOffcanvasLabel')).toBeNull();
    });

    it('enfoca el contenedor al abrir', () => {
      render(
        <DOffcanvas name="myOffcanvas">
          <DOffcanvas.Header>Test Header</DOffcanvas.Header>
          <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(screen.getByRole('dialog')).toHaveFocus();
    });

    it('no quita el foco a un hijo con autoFocus', () => {
      render(
        <DOffcanvas name="myOffcanvas">
          <DOffcanvas.Header>Test Header</DOffcanvas.Header>
          <DOffcanvas.Body>
            {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
            <input aria-label="Buscar" autoFocus />
          </DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(screen.getByRole('textbox', { name: 'Buscar' })).toHaveFocus();
    });

    describe('dentro de DContextProvider', () => {
      function ExampleOffcanvas() {
        const { closePortal } = useDPortalContext();
        return (
          <DOffcanvas name="exampleOffcanvas">
            <DOffcanvas.Header showCloseButton onClose={closePortal}>Test Header</DOffcanvas.Header>
            <DOffcanvas.Body>
              <button type="button">Primero</button>
              <button type="button">Último</button>
            </DOffcanvas.Body>
          </DOffcanvas>
        );
      }

      function EmptyExample() {
        return (
          <DOffcanvas name="exampleOffcanvasEmpty">
            <DOffcanvas.Header>Sin enfocables</DOffcanvas.Header>
            <DOffcanvas.Body>Solo texto</DOffcanvas.Body>
          </DOffcanvas>
        );
      }

      function HiddenInputExample() {
        return (
          <DOffcanvas name="exampleOffcanvasHiddenInput">
            <DOffcanvas.Header>Con input oculto</DOffcanvas.Header>
            <DOffcanvas.Body>
              <button type="button">Primero</button>
              <button type="button">Último</button>
              <input type="hidden" name="token" value="abc" />
            </DOffcanvas.Body>
          </DOffcanvas>
        );
      }

      function BoxFileExample() {
        return (
          <DOffcanvas name="exampleOffcanvasBoxFile">
            <DOffcanvas.Header>Con DBoxFile</DOffcanvas.Header>
            <DOffcanvas.Body>
              <button type="button">Primero</button>
              <DBoxFile accept={{ 'image/*': [] }}>Arrastra un archivo</DBoxFile>
            </DOffcanvas.Body>
          </DOffcanvas>
        );
      }

      // Solo la pestaña activa lleva tabindex="0": las inactivas no pueden ser
      // ni el primer ni el último candidato del bucle.
      function TabsExample() {
        return (
          <DOffcanvas name="exampleOffcanvasTabs">
            <DOffcanvas.Header>Con DTabs</DOffcanvas.Header>
            <DOffcanvas.Body>
              <DTabs
                options={[
                  { label: 'Tab 1', tab: 'tab1' },
                  { label: 'Tab 2', tab: 'tab2' },
                  { label: 'Tab 3', tab: 'tab3' },
                ]}
                defaultSelected="tab2"
              />
            </DOffcanvas.Body>
          </DOffcanvas>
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

      async function openOffcanvas(portal: keyof Portals = 'example') {
        const user = userEvent.setup();
        render(
          <DContextProvider
            availablePortals={{
              example: ExampleOffcanvas,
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
        const { dialog } = await openOffcanvas();

        expect(dialog).toHaveFocus();
        expect(dialog).toContainElement(document.activeElement as HTMLElement);
      });

      it('al abrir, Tab va al primer enfocable', async () => {
        const { user } = await openOffcanvas();

        await user.tab();
        expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
      });

      it('al abrir, Shift+Tab va al último enfocable', async () => {
        const { user } = await openOffcanvas();

        await user.tab({ shift: true });
        expect(screen.getByRole('button', { name: 'Último' })).toHaveFocus();
      });

      it('el bucle de Tab vuelve del último al primero y del primero al último', async () => {
        const { user } = await openOffcanvas();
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
          const { user, dialog } = await openOffcanvas(portal);

          await user.tab();
          expect(getFirst()).toHaveFocus();
          dialog.focus();
          await user.tab({ shift: true });
          expect(getLast()).toHaveFocus();
        });

        it('el bucle va del último al primero y del primero al último', async () => {
          const { user, dialog } = await openOffcanvas(portal);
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
        const { user, dialog } = await openOffcanvas('empty');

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
        <DOffcanvas name="myDialog">
          <DOffcanvas.Body>Cuerpo</DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(dialog()).not.toHaveAttribute('aria-labelledby');
      expect(dialog()).not.toHaveAttribute('aria-label');
    });

    it('no declara aria-labelledby con un header que solo cierra', () => {
      render(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Header showCloseButton onClose={jest.fn()} />
          <DOffcanvas.Body>Cuerpo</DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(dialog()).not.toHaveAttribute('aria-labelledby');
    });

    it('nombra el diálogo con el título del header, sin ids a mano', () => {
      render(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Header>Mi título</DOffcanvas.Header>
          <DOffcanvas.Body>Cuerpo</DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
      expect(dialog()).toHaveAccessibleName('Mi título');
    });

    it('vuelve a quedar sin aria-labelledby si el título desaparece', async () => {
      const { rerender } = render(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Header>Mi título</DOffcanvas.Header>
        </DOffcanvas>,
      );
      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');

      rerender(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Header showCloseButton onClose={jest.fn()} />
        </DOffcanvas>,
      );

      // El título que se va lo ve el observer, no el render.
      await waitFor(() => expect(dialog()).not.toHaveAttribute('aria-labelledby'));
    });

    it('nombra el diálogo con un título en el cuerpo, sin header', () => {
      // Un consumidor que no quiere header pone el id donde le convenga: el
      // diálogo toma ese título igual, que es como funcionaba antes de #1416.
      render(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Body>
            <h2 id="myDialogLabel">Título en el cuerpo</h2>
          </DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
      expect(dialog()).toHaveAccessibleName('Título en el cuerpo');
    });

    it('toma el título que llega después de abrir', async () => {
      function LateTitle() {
        const [ready, setReady] = useState(false);
        useEffect(() => { setReady(true); }, []);
        return (
          <DOffcanvas name="myDialog">
            <DOffcanvas.Body>
              {ready && <h2 id="myDialogLabel">Título tardío</h2>}
            </DOffcanvas.Body>
          </DOffcanvas>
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
        <DOffcanvas name="myDialog">
          <DOffcanvas.Body>
            {/* Sin texto a propósito: el nombre lo da su aria-label. */}
            {/* eslint-disable-next-line jsx-a11y/heading-has-content */}
            <h2 id="myDialogLabel" aria-label="Ajustes" />
          </DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
      expect(dialog()).toHaveAccessibleName('Ajustes');
    });

    it('toma un título compuesto por una imagen con alt', () => {
      render(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Body>
            <span id="myDialogLabel"><img src="/logo.svg" alt="Ajustes" /></span>
          </DOffcanvas.Body>
        </DOffcanvas>,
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
        <DOffcanvas name="emptyTitleDialog">
          <DOffcanvas.Header><EmptyTitle /></DOffcanvas.Header>
          <DOffcanvas.Body>Cuerpo</DOffcanvas.Body>
        </DOffcanvas>,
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
            <DOffcanvas name="myDialog">
              <DOffcanvas.Header>{titled ? 'Mi título' : null}</DOffcanvas.Header>
            </DOffcanvas>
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
            <DOffcanvas name="myDialog">
              <DOffcanvas.Header showCloseButton>{titled ? 'Ajustes' : null}</DOffcanvas.Header>
            </DOffcanvas>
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
        <DOffcanvas name="myDialog">
          {/* eslint-disable-next-line jsx-a11y/heading-has-content */}
          <DOffcanvas.Header><h2 aria-label="Ajustes" /></DOffcanvas.Header>
        </DOffcanvas>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
    });

    // Un `aria-labelledby` dentro de otro no se sigue: el nombre quedaría vacío.
    it('no toma un título vacío que apunta a otro con aria-labelledby', () => {
      const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
      render(
        <>
          <h2 id="otroTitulo">Otro título</h2>
          <DOffcanvas name="nestedLabelledby">
            <DOffcanvas.Body>
              {/* eslint-disable-next-line jsx-a11y/heading-has-content */}
              <h2 id="nestedLabelledbyLabel" aria-labelledby="otroTitulo" />
            </DOffcanvas.Body>
          </DOffcanvas>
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
        <DOffcanvas name="myDialog">
          <DOffcanvas.Header><LateTitle /></DOffcanvas.Header>
        </DOffcanvas>,
      );

      await waitFor(() => expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel'));
      expect(dialog()).toHaveAccessibleName('Tarde');
    });

    // jsdom no calcula el nombre desde un `title` descendiente; el navegador sí.
    it('toma un título que nombra con el atributo title nativo', () => {
      render(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Header><span title="Ajustes" /></DOffcanvas.Header>
        </DOffcanvas>,
      );

      expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel');
    });

    it('toma el atributo title que llega después de abrir', async () => {
      render(
        <DOffcanvas name="myDialog">
          <DOffcanvas.Header><span data-testid="title" /></DOffcanvas.Header>
        </DOffcanvas>,
      );
      expect(dialog()).not.toHaveAttribute('aria-labelledby');

      screen.getByTestId('title').setAttribute('title', 'Tarde');

      await waitFor(() => expect(dialog()).toHaveAttribute('aria-labelledby', 'myDialogLabel'));
    });

    it('nombra el diálogo con ariaLabel, sin header', () => {
      render(
        <DOffcanvas name="myDialog" ariaLabel="Mi diálogo">
          <DOffcanvas.Body>Cuerpo</DOffcanvas.Body>
        </DOffcanvas>,
      );

      expect(dialog()).toHaveAccessibleName('Mi diálogo');
      expect(dialog()).not.toHaveAttribute('aria-labelledby');
    });

    it('respeta ariaLabelledby con el título fuera del header', () => {
      render(
        <>
          <h2 id="tituloExterno">Título externo</h2>
          <DOffcanvas name="myDialog" ariaLabelledby="tituloExterno">
            <DOffcanvas.Body>Cuerpo</DOffcanvas.Body>
          </DOffcanvas>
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

      render(<DOffcanvas name="sinNombre"><DOffcanvas.Body>Cuerpo</DOffcanvas.Body></DOffcanvas>);
      await settle();
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toContain('has no accessible name');

      render(<DOffcanvas name="conTitulo"><DOffcanvas.Header>Título</DOffcanvas.Header></DOffcanvas>);
      render(<DOffcanvas name="conCuerpo"><DOffcanvas.Body><h2 id="conCuerpoLabel">T</h2></DOffcanvas.Body></DOffcanvas>);
      render(<DOffcanvas name="conAriaLabel" ariaLabel="Nombre" />);
      await settle();
      expect(warn).toHaveBeenCalledTimes(1);

      warn.mockRestore();
    });
  });
});
