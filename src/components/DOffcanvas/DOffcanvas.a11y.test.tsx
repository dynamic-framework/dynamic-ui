import { render } from '@testing-library/react';
import axe from '../../../tests/a11y/axeHelper';
import DOffcanvas from '.';

jest.mock('../../contexts', () => ({
  useDContext: () => ({
    iconMap: {
      xLg: 'x-lg-icon',
    },
    icon: {
      familyClass: 'bi',
      familyPrefix: 'bi',
    },
  }),
}));

describe('<DOffcanvas /> a11y', () => {
  it('should have no violations with header, body, and footer', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas">
        <DOffcanvas.Header>
          <span id="myOffcanvasLabel">Test Header</span>
        </DOffcanvas.Header>
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        <DOffcanvas.Footer>Test Footer</DOffcanvas.Footer>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations with a close button', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas">
        <DOffcanvas.Header showCloseButton onClose={jest.fn()}>
          <span id="myOffcanvasLabel">Test Header</span>
        </DOffcanvas.Header>
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations when opened from the top with a static backdrop', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas" openFrom="top" staticBackdrop>
        <DOffcanvas.Header>
          <span id="myOffcanvasLabel">Test Header</span>
        </DOffcanvas.Header>
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations when scrollable with a custom width', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas" scrollable width="320px">
        <DOffcanvas.Header>
          <span id="myOffcanvasLabel">Test Header</span>
        </DOffcanvas.Header>
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
        <DOffcanvas.Footer actionPlacement="start">Test Footer</DOffcanvas.Footer>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
  it('no tiene violaciones cuando el header no lleva id y el diálogo toma su nombre', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas">
        <DOffcanvas.Header>Test Header</DOffcanvas.Header>
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
    expect(results.passes.map(({ id }) => id)).toContain('aria-dialog-name');
  });

  it('no duplica el id cuando el consumidor ya lo puso en el título', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas">
        <DOffcanvas.Header>
          <span id="myOffcanvasLabel">Test Header</span>
        </DOffcanvas.Header>
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
    expect(results.passes.map(({ id }) => id)).toEqual(
      expect.arrayContaining(['duplicate-id-aria', 'aria-dialog-name']),
    );
  });

  it('no tiene violaciones sin título cuando lleva ariaLabel', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas" ariaLabel="Filtros">
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
    expect(results.passes.map(({ id }) => id)).toContain('aria-dialog-name');
  });

  it('no duplica el id cuando el título vive fuera del header', async () => {
    const { container } = render(
      <DOffcanvas name="myOffcanvas" ariaLabelledby="externalTitle">
        <DOffcanvas.Header>Test Header</DOffcanvas.Header>
        <DOffcanvas.Body>
          <h2 id="externalTitle">Filtrar resultados</h2>
        </DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
    expect(results.passes.map(({ id }) => id)).toEqual(
      expect.arrayContaining(['duplicate-id-aria', 'aria-dialog-name']),
    );
  });

  // #1416 — los casos sin ids puestos a mano: el header se adjudica el id del
  // título solo, y sin título el nombre tiene que venir de `ariaLabel`.
  it('should have no violations without header, named with ariaLabel', async () => {
    const { container } = render(
      <DOffcanvas name="myDialog" ariaLabel="My dialog">
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations with a header title and no ids of our own', async () => {
    const { container } = render(
      <DOffcanvas name="myDialog">
        <DOffcanvas.Header>Test Header</DOffcanvas.Header>
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have no violations with a header that only closes, named with ariaLabel', async () => {
    const { container } = render(
      <DOffcanvas name="myDialog" ariaLabel="My dialog">
        <DOffcanvas.Header showCloseButton onClose={jest.fn()} />
        <DOffcanvas.Body>Test Body</DOffcanvas.Body>
      </DOffcanvas>,
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
