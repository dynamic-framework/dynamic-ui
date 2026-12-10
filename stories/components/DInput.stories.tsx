import { Meta, StoryObj } from '@storybook/react-vite';

import type { ComponentProps } from 'react';

import { ICONS, CONTEXT_PROVIDER_CONFIG_MATERIAL } from '../config/constants';
import { DContextProvider, DIcon, DInput } from '../../src';
import { PREFIX_BS } from '../../src/components/config';

const meta = {
  title: 'Design System/Components/Input',
  component: DInput,
  parameters: {
    docs: {
      description: {
        component: `
Wrapper around Bootstrap input group elements.

Give textual form controls like \`<input>s\`, \`<textarea>s\` and \`<label>s\` an upgrade with custom styles, sizing, focus states, and more.

To understand in more detail the aspects covered by this component, review the following documentation:

+ [Bootstrap Forms](https://getbootstrap.com/docs/5.3/forms/overview/)
+ [Bootstrap Form Control](https://getbootstrap.com/docs/5.3/forms/forcontrol/)
+ [Bootstrap Input Group](https://getbootstrap.com/docs/5.3/forms/input-group/)

## Labels

\`label\` accepts any \`ReactNode\`, not only a string, so a field name can carry a link, a tooltip
trigger or a button that opens a modal — the terms-and-conditions pattern.

Passing a string keeps working exactly as before; the type was widened, not changed. Two things to
watch for when moving to a richer label:

+ **Give the control an accessible name.** A text label doubles as the name; a node does not, since
the name becomes whatever the subtree computes to. Pass \`aria-label\` with the plain-text name of
the field. A development-only warning fires when this is missing.
+ **Do not combine it with \`floatingLabel\`**, whose layout animates a single line of text. This
also warns in development.
+ **Reach for \`<a href>\` first.** A link is not a labelable element, so it is a valid descendant
of a label, and browsers exempt it from the label's click forwarding. A \`<button>\` is labelable
and therefore a forbidden descendant under the HTML content model — put it outside the label
instead. A \`span\` with \`role\` and \`tabindex\` is valid but gets no exemption: the component
suppresses the forwarded click for it, and handling Enter and Space is then on you.

The only code that breaks on upgrade is code that reads the prop type back out of the component and
treats it as a string — \`ComponentProps<typeof DInput>['label']\` forwarded to \`placeholder\` or
\`aria-label\`, or called with a string method. Type the wrapper's own \`label\` as \`string\`, or
narrow with \`typeof label === 'string'\` at the point where it is forwarded.

## CSS Variables

The Bootstrap documentation provides details on the default [Input Form CSS Variables](https://getbootstrap.com/docs/5.3/forms/form-control/#css)
and so it does [Input Group CSS Variables](https://getbootstrap.com/docs/5.3/forms/input-group/#css)

| Variable                                  | Class         | Type            | Description                 |
|-------------------------------------------|---------------|-----------------|-----------------------------|
| --${PREFIX_BS}label-color                 | :root         | css color unit  | Label color                 |
| --${PREFIX_BS}label-font-weight           | :root         | css font weight | Label font weight           |
| --${PREFIX_BS}label-font-size             | :root         | css length unit | Label font size             |
| --${PREFIX_BS}label-padding-x             | :root         | css length unit | Label horizontal padding    |
| --${PREFIX_BS}label-padding-y             | :root         | css length unit | Label vertical padding      |
| --${PREFIX_BS}input-bg                    | :root         | css color unit  | Input background            |
| --${PREFIX_BS}input-color                 | :root         | css color unit  | Input text color            |
| --${PREFIX_BS}input-placeholder-color     | :root         | css color unit  | Input placeholder color     |
| --${PREFIX_BS}input-border-color          | :root         | css color unit  | Input border color          |
| --${PREFIX_BS}input-border-width          | :root         | css length unit | Input border width          |
| --${PREFIX_BS}input-border-radius         | :root         | css length unit | Input border radius         |
| --${PREFIX_BS}input-border-radius-sm      | not declared  | css length unit | Small input border radius   |
| --${PREFIX_BS}input-border-radius-lg      | not declared  | css length unit | Large input border radius   |
| --${PREFIX_BS}input-focus-border-color    | :root         | css color unit  | Input focus border color    |
| --${PREFIX_BS}input-focus-box-shadow      | :root         | css shadow      | Input focus box shadow      |
| --${PREFIX_BS}input-disabled-bg           | :root         | css color unit  | Input disable background    |
| --${PREFIX_BS}input-disabled-color        | :root         | css color unit  | Input disable color         |
| --${PREFIX_BS}input-disabled-border-color | :root         | css color unit  | Input disable border color  |
| --${PREFIX_BS}form-text-padding           | .form-text    | css length unit | Hint padding                |
| --${PREFIX_BS}form-text-gap               | .form-text    | css length unit | Space between hint elements |
| --${PREFIX_BS}form-text-color             | :root         | css color unit  | Hint color                  |
| --${PREFIX_BS}form-text-font-size         | :root         | css length unit | Hint font size              |
| --${PREFIX_BS}form-control-text-align     | .form-control | css text align  | Input text align            |

\`--${PREFIX_BS}input-border-radius-sm\` and \`--${PREFIX_BS}input-border-radius-lg\` are not declared by
the library: each falls back to \`--${PREFIX_BS}input-border-radius\` where it is read, so moving the base
radius moves the three sizes and the \`.input-group\` outline with them. Declare one only to give that size
a radius of its own.
        `,
      },
    },
  },
  argTypes: {
    id: {
      control: 'text',
      type: 'string',
      description: 'The id of the input',
      table: { category: 'HTML Attributes' },
    },
    name: {
      control: 'text',
      type: 'string',
      description: 'Name of the input',
      table: { category: 'HTML Attributes' },
    },
    className: {
      control: 'text',
      type: 'string',
      table: { category: 'Appearance' },
    },
    style: {
      control: 'object',
      table: { category: 'Appearance' },
    },
    iconFamilyClass: {
      control: 'text',
      type: 'string',
      table: { category: 'Icon' },
    },
    iconFamilyPrefix: {
      control: 'text',
      type: 'string',
      table: { category: 'Icon' },
    },
    iconMaterialStyle: {
      control: 'boolean',
      type: 'boolean',
      table: { category: 'Icon' },
    },
    label: {
      control: 'text',
      description: 'Accepts any ReactNode. A text label doubles as the accessible name; a richer one needs an explicit aria-label.',
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },
    placeholder: {
      control: 'text',
      type: 'string',
      table: { category: 'Content' },
    },
    type: {
      control: 'select',
      options: ['text', 'email', 'number'],
      type: 'string',
      description: 'The type of the input',
      table: { category: 'HTML Attributes' },
    },
    value: {
      control: 'text',
      type: 'string',
      description: 'The value of the input',
      table: { category: 'Content' },
    },
    size: {
      control: {
        type: 'select',
        labels: {
          undefined: 'empty',
        },
      },
      type: 'string',
      options: [undefined, 'sm', 'lg'],
      table: { category: 'Appearance' },
    },
    inputMode: {
      control: 'text',
      type: 'string',
      description: 'Input mode',
      table: { category: 'HTML Attributes' },
    },
    pattern: {
      control: 'text',
      type: 'string',
      description: 'Pattern to validate',
      table: { category: 'HTML Attributes' },
    },
    disabled: {
      control: 'boolean',
      type: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        category: 'Behavior',
      },
    },
    readOnly: {
      control: 'boolean',
      type: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        category: 'Behavior',
      },
    },
    loading: {
      control: 'boolean',
      type: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        category: 'Behavior',
      },
    },
    iconStart: {
      control: {
        type: 'select',
        labels: {
          undefined: 'empty',
        },
      },
      type: 'string',
      options: [undefined, ...ICONS],
      table: { category: 'Icon' },
    },
    iconStartDisabled: {
      control: 'boolean',
      type: 'boolean',
      table: { category: 'Behavior' },
    },
    iconStartAriaLabel: {
      control: 'text',
      type: 'string',
      table: { category: 'Content' },
    },
    iconStartTabIndex: {
      control: 'number',
      type: 'number',
      table: { category: 'HTML Attributes' },
    },
    iconStartFamilyClass: {
      control: 'text',
      type: 'string',
      table: { category: 'Icon' },
    },
    iconStartFamilyPrefix: {
      control: 'text',
      type: 'string',
      table: { category: 'Icon' },
    },
    iconStartMaterialStyle: {
      control: 'boolean',
      type: 'boolean',
      table: { category: 'Icon' },
    },
    iconEnd: {
      control: {
        type: 'select',
        labels: {
          undefined: 'empty',
        },
      },
      type: 'string',
      options: [undefined, ...ICONS],
      table: { category: 'Icon' },
    },
    iconEndDisabled: {
      control: 'boolean',
      type: 'boolean',
      table: { category: 'Behavior' },
    },
    iconEndAriaLabel: {
      control: 'text',
      type: 'string',
      table: { category: 'Content' },
    },
    iconEndTabIndex: {
      control: 'number',
      type: 'number',
      table: { category: 'HTML Attributes' },
    },
    iconEndFamilyClass: {
      control: 'text',
      type: 'string',
      table: { category: 'Icon' },
    },
    iconEndFamilyPrefix: {
      control: 'text',
      type: 'string',
      table: { category: 'Icon' },
    },
    iconEndMaterialStyle: {
      control: 'boolean',
      type: 'boolean',
      table: { category: 'Icon' },
    },
    hint: {
      control: 'text',
      type: 'string',
      description: 'Hint to display, also used to display validity feedback',
      table: { category: 'Content' },
    },
    invalid: {
      control: 'boolean',
      type: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        category: 'Behavior',
      },
    },
    valid: {
      control: 'boolean',
      type: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        category: 'Behavior',
      },
    },
    floatingLabel: {
      control: 'boolean',
      type: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        category: 'Appearance',
      },
    },
    onIconStartClick: {
      action: 'onIconStartClicked',
      table: { category: 'Events' },
    },
    onIconEndClick: {
      action: 'onIconEndClicked',
      table: { category: 'Events' },
    },
    onChange: {
      action: 'onChange',
      table: { category: 'Events' },
    },
    onBlur: {
      action: 'onBlur',
      table: { category: 'Events' },
    },
    onFocus: {
      action: 'onFocus',
      table: { category: 'Events' },
    },
    onWheel: {
      action: 'onWheel',
      table: { category: 'Events' },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    value: undefined,
    hint: 'Assistive text',
  },
};

export const Invalid: Story = {
  args: {
    id: 'componentId3',
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    value: undefined,
    iconStart: 'Smile',
    iconStartAriaLabel: 'start action',
    iconEnd: undefined,
    hint: 'Assistive text',
    invalid: true,
  },
};

export const Valid: Story = {
  args: {
    id: 'componentId4',
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    value: undefined,
    iconStart: 'Smile',
    iconStartAriaLabel: 'start action',
    iconEnd: undefined,
    hint: 'Assistive text',
    valid: true,
  },
};

export const Disabled: Story = {
  args: {
    id: 'componentId5',
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    value: undefined,
    iconEnd: 'ArrowRight',
    iconEndAriaLabel: 'start action',
    hint: 'Assistive text',
    disabled: true,
  },
};

export const Floating: Story = {
  args: {
    id: 'componentId7',
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    value: '',
    iconEnd: 'ArrowRight',
    iconEndAriaLabel: 'end action',
    hint: 'Assistive text',
    floatingLabel: true,
  },
};

export const CustomInputStart: Story = {
  args: {
    id: 'componentId8',
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    inputStart: (
      <DIcon
        icon="User"
      />
    ),
  },
};

export const CustomInputEnd: Story = {
  args: {
    id: 'componentId9',
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    inputEnd: (
      <DIcon
        icon="ArrowRight"
      />
    ),
  },
};

export const MaterialIcon: Story = {
  render: (args: ComponentProps<typeof DInput>) => (
    <DContextProvider
      {...CONTEXT_PROVIDER_CONFIG_MATERIAL}
    >
      <DInput {...args} />
    </DContextProvider>
  ),
  args: {
    id: 'componentId10',
    label: 'Label',
    placeholder: 'Placeholder',
    type: 'text',
    iconStart: 'face_5',
    iconStartAriaLabel: 'start action',
  },
};

export const LabelWithAction: Story = {
  parameters: {
    docs: {
      description: {
        story: `
\`label\` accepts any \`ReactNode\`, so a field name can sit next to a trigger that reveals extra
information — a link to a longer explanation, or a tooltip or modal trigger.

This example uses a link because a \`<button>\` is a labelable element and so a forbidden descendant
of \`<label>\` under the HTML content model. A modal trigger that has to be a button belongs outside
the label.

Pass \`aria-label\` with the plain-text name of the field: the accessible name otherwise becomes
whatever the label subtree computes to, which includes the trigger's own text. A development-only
warning fires when this is missing.

A rich label does not fit \`floatingLabel\`, whose layout animates a single line of text. That
combination also warns in development.
        `,
      },
    },
  },
  args: {
    id: 'componentIdLabelAction',
    'aria-label': 'CVV',
    placeholder: '123',
    type: 'text',
    label: (
      <>
        CVV
        {' '}
        <a href="https://dynamicframework.dev" target="_blank" rel="noreferrer">
          What is this?
        </a>
      </>
    ),
  },
};
