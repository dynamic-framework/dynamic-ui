import { useState } from 'react';
import { Meta, StoryObj } from '@storybook/react-vite';

import { DButton, DInputPin } from '../../src';
import { PREFIX_BS } from '../../src/components/config';

const meta = {
  title: 'Design System/Components/Input Pin',
  component: DInputPin,
  parameters: {
    docs: {
      description: {
        component: `
Component with a partial API of \`d-input\` to take a pin/otp code.

## CSS Variables

The Bootstrap documentation provides details on the default [Input Form CSS Variables](https://getbootstrap.com/docs/5.3/forms/form-control/#css)

| Variable                                                | Class         | Type            | Description                 |
|---------------------------------------------------------|---------------|-----------------|-----------------------------|
| --${PREFIX_BS}label-color                               | :root         | css color unit  | Label color                 |
| --${PREFIX_BS}label-font-weight                         | :root         | css font weight | Label font weight           |
| --${PREFIX_BS}label-font-size                           | :root         | css length unit | Label font size             |
| --${PREFIX_BS}label-padding-x                           | :root         | css length unit | Label horizontal padding    |
| --${PREFIX_BS}label-padding-y                           | :root         | css length unit | Label vertical padding      |
| --${PREFIX_BS}input-pin-form-gap                        | .d-input-pin  | css length unit | Space between inputs        |
| --${PREFIX_BS}input-pin-form-control-size               | .d-input-pin  | css length unit | Input width                 |
| --${PREFIX_BS}input-pin-form-control-focus-border-color | .d-input-pin  | css color unit  | Input focus border color    |
| --${PREFIX_BS}input-pin-form-control-focus-box-shadow   | .d-input-pin  | css box shadow  | Input focus box shadow      |
| --${PREFIX_BS}form-text-padding                         | .form-text    | css length unit | Hint padding                |
| --${PREFIX_BS}form-text-gap                             | .form-text    | css length unit | Space between hint elements |
| --${PREFIX_BS}form-text-color                           | :root         | css color unit  | Hint color                  |
| --${PREFIX_BS}form-control-text-align                   | .form-control | css text align  | Input text align            |

## Ids of the character inputs

The group takes the \`id\` prop — or a generated one when it is not given — and each
character input is identified from it as \`\${id}PinIndex\${index}\`, so two pins on the
same page never share an id and each label activates its own first character.

\`\`\`jsx
<DInputPin id="newPin" label="New pin" />
// group id="newPin", inputs id="newPinPinIndex0" … "newPinPinIndex3",
// label for="newPinPinIndex0"
\`\`\`

> **Changed in 2.14.0.** The character inputs used the fixed ids \`pinIndex0\`,
> \`pinIndex1\` and so on, shared by every instance on the page. A selector such as
> \`#pinIndex0\` has to become \`#\${id}PinIndex0\` — and the \`id\` prop, which until now
> only reached the group, is the way to keep it stable. The \`name\` of each input
> (\`pin-0\`, \`pin-1\`, …) is unchanged.
        `,
      },
    },
  },
  argTypes: {
    id: {
      control: 'text',
      type: 'string',
      description: 'The id of the group. Each character input derives its own id from it, as `<id>PinIndex<index>` — for id="newPin", `newPinPinIndex0`. Generated when it is not given, so two instances never share an id.',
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
    label: {
      control: 'text',
      description: 'Accepts any ReactNode. Each character input carries its own aria-label, so this never acts as the accessible name.',
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },
    placeholder: {
      control: 'text',
      type: 'string',
      table: { category: 'Content' },
    },
    inputAriaLabel: {
      control: false,
      description: 'Builds the accessible name of each character input from its 1-based position '
        + 'and the total, `(index, total) => string`. Without it the name is `<aria-label> N of M`, '
        + 'whose word order is English.',
      table: { category: 'Content', type: { summary: '(index: number, total: number) => string' } },
    },
    type: {
      control: 'select',
      options: ['number', 'text', 'tel'],
      type: 'string',
      description: 'Type of the inputs',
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
      description: 'Locks the characters already entered: the fields keep their value and their focus, but typing, deleting and pasting do nothing.',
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
    secret: {
      control: 'boolean',
      type: 'boolean',
      table: {
        defaultValue: { summary: 'false' },
        category: 'Behavior',
      },
      description: 'Hide the characters',
    },
    characters: {
      control: 'number',
      type: 'number',
      description: 'Number of characters of the pin',
      table: { category: 'Behavior' },
    },
    innerInputMode: {
      control: 'select',
      options: ['number', 'text', 'tel'],
      type: 'string',
      description: 'Keyboard style',
      table: { category: 'HTML Attributes' },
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
    hint: {
      control: 'text',
      type: 'string',
      description: 'Hint to display, also used to display validity feedback',
      table: { category: 'Content' },
    },
    onChange: {
      action: 'onChange',
      table: { category: 'Events' },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DInputPin>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Label',
    characters: 4,
    type: 'text',
    hint: 'Assistive text',
    disabled: false,
    loading: false,
    secret: false,
    invalid: false,
    valid: false,
  },
};

export const WithoutLabel: Story = {
  args: {
    id: 'componentId2',
    characters: 4,
    type: 'text',
    disabled: false,
    loading: false,
    secret: false,
    invalid: false,
    valid: false,
  },
};

export const ReadOnly: Story = {
  parameters: {
    docs: {
      description: {
        story: 'With `readOnly` the characters already entered stay as they are: the fields keep receiving focus, so the code can still be read with the keyboard, but typing, deleting and pasting do nothing. Type a code and lock it to see it.',
      },
    },
  },
  render: function Render(args) {
    const [readOnly, setReadOnly] = useState(false);
    return (
      <div className="d-flex flex-column align-items-start gap-4">
        <DInputPin {...args} readOnly={readOnly} />
        <DButton
          text={readOnly ? 'Unlock' : 'Lock'}
          onClick={() => setReadOnly((prev) => !prev)}
        />
      </div>
    );
  },
  args: {
    id: 'readOnlyPin',
    label: 'Label',
    characters: 4,
    type: 'text',
  },
};

export const TwoInstances: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Each instance identifies its character inputs from its own id, so the labels activate the pin they belong to. Giving every instance an `id` keeps those ids stable across renders; without it they are generated.',
      },
    },
  },
  render: function Render(args) {
    return (
      <div className="d-flex flex-column gap-4">
        <DInputPin {...args} id="newPin" label="New pin" />
        <DInputPin {...args} id="confirmPin" label="Confirm pin" />
      </div>
    );
  },
  args: {
    characters: 4,
    type: 'text',
    secret: true,
  },
};

export const Invalid: Story = {
  args: {
    id: 'componentId3',
    label: 'Label',
    characters: 4,
    type: 'text',
    hint: 'Assistive text',
    disabled: false,
    loading: false,
    secret: false,
    invalid: true,
    valid: false,
  },
};

export const Valid: Story = {
  args: {
    id: 'componentId4',
    label: 'Label',
    characters: 4,
    type: 'text',
    hint: 'Assistive text',
    disabled: false,
    loading: false,
    secret: false,
    invalid: false,
    valid: true,
  },
};

export const Disabled: Story = {
  args: {
    id: 'componentId5',
    label: 'Label',
    characters: 4,
    type: 'text',
    hint: 'Assistive text',
    disabled: true,
    loading: false,
    secret: false,
    invalid: false,
    valid: false,
  },
};
