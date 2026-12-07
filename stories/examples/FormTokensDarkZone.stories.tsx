import { Meta, StoryObj } from '@storybook/react-vite';

import type { ReactNode } from 'react';

import DSelect from '../../src/components/DSelect';

/*
 * STORY TEMPORAL — #1276.
 *
 * Existe sólo para mirar con los ojos lo que hizo el cambio: que el campo, el
 * texto de ayuda y el control de DSelect se mueven desde el bloque de una zona,
 * con variables y sin una sola regla por selector. Borrar antes de mezclar.
 */

const OPTIONS = [
  { label: 'Transferencia a otra cuenta', value: '1' },
  { label: 'Pago de servicios', value: '2' },
  { label: 'Pago de tarjeta', value: '3' },
];

/** Lo que una zona oscura declara siempre: superficie, texto y bordes. */
const SURFACE = `
  --bs-body-bg-rgb: var(--bs-dark-rgb);
  --bs-body-bg: rgb(var(--bs-body-bg-rgb));
  --bs-body-color-rgb: var(--bs-white-rgb);
  --bs-body-color: rgb(var(--bs-body-color-rgb));
  --bs-border-color: rgba(var(--bs-white-rgb), .15);
  --bs-label-color: rgb(var(--bs-gray-100-rgb));
  color: var(--bs-body-color);
  background-color: var(--bs-body-bg);
`;

/*
 * Las dos zonas van en un `<style>` de la story a propósito: son exactamente lo
 * que un theme escribe en `zones.<nombre>.vars`, un bloque plano de variables.
 * Si alguna necesitara un selector de componente, el cambio no estaría hecho.
 */
const ZONES = `
[data-bs-theme="df-1276-heredada"] {${SURFACE}}

[data-bs-theme="df-1276-movida"] {${SURFACE}
  --bs-form-text-color: rgb(var(--bs-gray-300-rgb));
  --bs-input-bg: rgb(var(--bs-gray-900-rgb));
  --bs-input-color: rgb(var(--bs-white-rgb));
  --bs-input-placeholder-color: rgb(var(--bs-gray-500-rgb));
  --bs-input-border-color: rgba(var(--bs-white-rgb), .25);
  --bs-input-focus-border-color: rgb(var(--bs-primary-300-rgb));
  --bs-input-border-radius: .5rem;
  --bs-input-disabled-bg: rgb(var(--bs-gray-800-rgb));
  --bs-input-disabled-color: rgb(var(--bs-gray-400-rgb));
  --bs-input-disabled-border-color: rgba(var(--bs-white-rgb), .12);
}
`;

type FieldProps = {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
};

function Field({
  id, label, hint, children,
}: FieldProps) {
  return (
    <div className="mb-3">
      <label className="form-label d-block" htmlFor={id}>
        {label}
        {children}
      </label>
      {hint && <div className="form-text">{hint}</div>}
    </div>
  );
}

type PanelProps = {
  title: string;
  note: string;
  zone?: string;
  suffix: string;
};

function Panel({
  title, note, zone, suffix,
}: PanelProps) {
  return (
    <div
      className="p-4 rounded-3 border"
      data-bs-theme={zone}
      style={{ flex: '1 1 20rem' }}
    >
      <h3 className="h6 mb-1">{title}</h3>
      <p className="small opacity-75 mb-4">{note}</p>

      <Field
        id={`value-${suffix}`}
        label="Campo con valor"
        hint="El texto de ayuda lee --bs-form-text-color."
      >
        <input type="text" className="form-control" id={`value-${suffix}`} defaultValue="Cuenta principal" />
      </Field>

      <Field id={`placeholder-${suffix}`} label="Campo vacío">
        <input type="text" className="form-control" id={`placeholder-${suffix}`} placeholder="Número de cuenta" />
      </Field>

      <Field
        id={`disabled-${suffix}`}
        label="Deshabilitado"
        hint="Antes caía a --bs-gray-100 y no seguía a --bs-input-disabled-bg."
      >
        <input type="text" className="form-control" id={`disabled-${suffix}`} defaultValue="No editable" disabled />
      </Field>

      <Field id={`select-${suffix}`} label="form-select nativo">
        <select className="form-select" id={`select-${suffix}`} defaultValue="1">
          <option value="1">Transferencia a otra cuenta</option>
          <option value="2">Pago de servicios</option>
        </select>
      </Field>

      <Field id={`group-${suffix}`} label="Con addon">
        <div className="input-group">
          <span className="input-group-text">$</span>
          <input type="text" className="form-control" id={`group-${suffix}`} defaultValue="1.250,00" />
        </div>
      </Field>

      <DSelect
        id={`dselect-${suffix}`}
        label="DSelect"
        options={OPTIONS}
        defaultValue={OPTIONS[0]}
      />
    </div>
  );
}

const meta = {
  title: 'Design System/Examples/Form Tokens Dark Zone',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
**Story temporal de #1276.** Compara las tres situaciones de un formulario dentro
de una zona oscura, con el mismo marcado en las tres y sin ninguna regla por
selector: lo único que cambia es el bloque de variables de la zona.
        `,
      },
    },
  },
  tags: ['!autodocs', '!manifest'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Comparison: Story = {
  render: () => (
    <>
      {/* eslint-disable-next-line react/no-danger */}
      <style dangerouslySetInnerHTML={{ __html: ZONES }} />
      <div className="d-flex flex-wrap align-items-start gap-4 p-4">
        <Panel
          suffix="raiz"
          title="Raíz, tema claro"
          note="La referencia: nada declarado, todo en los valores de la librería."
        />
        <Panel
          suffix="heredada"
          zone="df-1276-heredada"
          title="Zona oscura sin tocar los campos"
          note="Sólo superficie y texto del cuerpo. El campo resuelve --bs-input-bg y --bs-input-color en el raíz, así que se queda claro y legible en vez de blanco sobre blanco. El hint sí sigue gris: le falta su variable."
        />
        <Panel
          suffix="movida"
          zone="df-1276-movida"
          title="Zona oscura con los campos movidos"
          note="La misma zona más --bs-input-* y --bs-form-text-color. Fondo, texto, placeholder, borde, radio y estado deshabilitado siguen a la zona, y DSelect va con ellos."
        />
      </div>
    </>
  ),
};
