import { Meta, StoryObj } from '@storybook/react-vite';
import DButtonIcon from '../../src/components/DButtonIcon';
import { PREFIX_BS } from '../../src/components/config';
import DDropdown, { DropdownAction } from '../../src/components/DDropdown/DDropdown';
import { DButton } from '../../src';

const meta = {
  title: 'Design System/Components/Dropdown',
  component: DDropdown,
  parameters: {
    docs: {
      description: {
        component: `
## Description
A dropdown menu component to display a list of actions (buttons, links, dividers, etc).

The dropdown automatically adjusts its position depending on the available space in the viewport.

---

## Keyboard interaction

The menu follows the menu button pattern (\`role="menu"\` with \`role="menuitem"\` items and \`role="separator"\` dividers):

| Key | Behavior |
| --- | -------- |
| \`Enter\` / \`Space\` | Opens the menu and moves focus to the first enabled action |
| \`ArrowDown\` / \`ArrowUp\` | Opens the menu on the first/last action, or moves focus between the enabled actions (disabled actions and dividers are skipped, and focus wraps around) |
| \`Home\` / \`End\` | Moves focus to the first/last enabled action |
| \`Escape\` | Closes the menu and returns focus to the toggle |
| \`Tab\` | Closes the menu and returns focus to the toggle, from where tabbing continues (the open menu is a single tab stop, as the pattern requires) |

Opening the menu with the pointer leaves focus on the toggle.

---

## Props

| Prop            | Type                              | Description |
| ---------------- | --------------------------------- | ----------- |
| actions          | \`DropdownAction[]\`              | List of menu actions |
| dropdownToggle   | \`(props) => ReactNode\`          | Custom toggle renderer or element |
| toggleAriaLabel  | \`string\`                        | Accessible name of the default toggle, ignored with \`dropdownToggle\` (defaults to \`'Toggle Dropdown'\`) |
| className        | \`string\`                        | Additional class names for the wrapper |
| classNameMenu    | \`string\`                        | Additional class names for the dropdown menu |
| asPortal         | \`boolean\`                       | If true, the dropdown menu is rendered in a portal (default: false) |
| placement        | \`'auto' \\| 'down' \\| 'up' \\| 'start' \\| 'end'\` | Preferred side to open the menu, with automatic flip/shift to stay inside the viewport |
| alignment        | \`'start' \\| 'end' \\| 'center'\` | Horizontal alignment of the menu relative to the toggle, applied only when the resolved placement is \`down\`/\`up\` (defaults to \`'start'\`) |

---

## DropdownAction

| Prop        | Type | Description |
| ------------ | ---- | ----------- |
| label        | \`string\` | Action text label |
| icon         | \`string\` | Icon name (optional) |
| href         | \`string\` | If provided, renders as a link |
| onClick      | \`({ open, toggle }) => void\` | Callback fired on click |
| disabled     | \`boolean\` | Disables the action |
| color        | \`'default' | 'danger' | 'success' | 'warning' | 'info'\` | Visual variant |
| isDivider    | \`boolean\` | Renders a divider line between items |

---

## CSS Variables

| Variable | Class | Type | Description |
| -------- | ------ | ---- | ----------- |
| --${PREFIX_BS}dropdown-bg | .dropdown-menu | color | Menu background color |
| --${PREFIX_BS}dropdown-border-radius | .dropdown-menu | length | Border radius of the dropdown |
| --${PREFIX_BS}dropdown-item-padding | .dropdown-item | length | Inner padding of each item |
        `,
      },
    },
  },
  argTypes: {
    className: {
      control: 'text',
      description: 'Additional class names for the dropdown container',
      type: 'string',
      table: { category: 'Appearance' },
    },
    asPortal: {
      control: 'boolean',
      description: 'If true, the dropdown menu is rendered in a portal (default: false)',
      table: { category: 'Behavior' },
    },
    actions: {
      control: 'object',
      description: 'List of actions displayed in the dropdown menu',
      table: {
        category: 'Content',
        type: {
          summary: 'DropdownAction[]',
          detail: `{
  label: string;
  icon?: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  color?: 'default' | 'danger' | 'success' | 'warning' | 'info';
  isDivider?: boolean;
}`,
        },
      },
    },
    dropdownToggle: {
      control: false,
      description: 'Custom element or function to render the dropdown toggle button',
      table: { category: 'Content' },
    },
    toggleAriaLabel: {
      control: 'text',
      type: 'string',
      description: 'Accessible name of the default toggle. Ignored with `dropdownToggle`',
      table: { category: 'Content', defaultValue: { summary: 'Toggle Dropdown' } },
    },
    placement: {
      control: 'select',
      options: ['auto', 'down', 'up', 'start', 'end'],
      description: 'Preferred side to open the menu, with automatic flip/shift to stay inside the viewport',
      table: { category: 'Appearance' },
    },
    alignment: {
      control: 'radio',
      options: ['start', 'end', 'center'],
      description: 'Horizontal alignment of the menu relative to the toggle, applied only when the resolved placement is `down`/`up`',
      table: { category: 'Appearance' },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ height: 350 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DDropdown>;

export default meta;

type Story = StoryObj<typeof meta>;

const baseActions: DropdownAction[] = [
  { label: 'Edit', icon: 'Pencil', onClick: () => {} },
  { label: 'Duplicate', icon: 'Copy' },
  { isDivider: true, label: '' },
  { label: 'Delete', icon: 'Trash2', color: 'danger' },
];

export const DisabledActions: Story = {
  args: {
    asPortal: false,
    actions: [
      { label: 'Active action', icon: 'Check' },
      { label: 'Disabled action', disabled: true },
    ],
    placement: 'auto',
  },
};

export const CustomToggle: Story = {
  args: {
    actions: baseActions,
    dropdownToggle: ({ open, toggle }: { open: boolean, toggle: () => void }) => (
      <DButtonIcon
        icon={open ? 'ChevronUp' : 'ChevronDown'}
        color="primary"
        variant="link"
        onClick={toggle}
        aria-label="Open dropdown"
      />
    ),
  },
  parameters: {
    docs: {
      description: {
        story: 'Example using a custom button component as the dropdown toggle.',
      },
    },
  },
};

export const CustomToggle2: Story = {
  args: {
    actions: baseActions,
    dropdownToggle: ({ open, toggle }: { open: boolean, toggle: () => void }) => (
      <DButton
        iconEnd={open ? 'ChevronUp' : 'ChevronDown'}
        color="primary"
        text="Button"
        onClick={toggle}
      />
    ),
  },
  parameters: {
    docs: {
      description: {
        story: 'Example using a custom button component as the dropdown toggle.',
      },
    },
  },
};

export const WithLinks: Story = {
  args: {
    actions: [
      { label: 'Open Google', href: 'https://google.com', icon: 'Globe' },
      { label: 'Open Storybook Docs', href: 'https://storybook.js.org', icon: 'Book' },
    ],
  },
};

export const WithDividers: Story = {
  args: {
    dropdownToggle: ({ toggle }: { open: boolean, toggle: () => void }) => (
      <DButton onClick={toggle} text="Button" />
    ),
    actions: [
      { label: 'First action', icon: 'Star' },
      { isDivider: true, label: '' },
      { label: 'Second action', icon: 'Check' },
      { isDivider: true, label: '' },
      { label: 'Third action', icon: 'Trash2', color: 'danger' },
    ],
  },
};

export const Placements: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4rem',
        padding: '4rem',
      }}
    >
      {(['down', 'up', 'start', 'end'] as const).map((placement) => (
        <div key={placement} style={{ textAlign: 'center' }}>
          <p className="mb-2 text-capitalize">{placement}</p>
          <DDropdown actions={baseActions} placement={placement} />
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: `Each of the 4 supported placements: \`down\`, \`up\`, \`start\` and \`end\`.
The menu always flips and shifts as needed to stay fully inside the viewport,
even switching axis (e.g. \`start\`/\`end\` to \`down\`/\`up\`) when there isn't
enough room in either direction of the requested axis.`,
      },
    },
  },
};

export const Alignment: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4rem',
        padding: '4rem',
      }}
    >
      {(['start', 'end', 'center'] as const).map((alignment) => (
        <div key={alignment} style={{ textAlign: 'center' }}>
          <p className="mb-2 text-capitalize">{alignment}</p>
          <DDropdown actions={baseActions} placement="down" alignment={alignment} />
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: `Horizontal alignment of the menu relative to the toggle: \`start\` (default,
left edge aligned), \`end\` (right edge aligned) and \`center\`. Only applies when the
resolved placement is \`down\`/\`up\`. As with placement, the menu always shifts/clamps
as needed to stay fully inside the viewport, falling back to the opposite edge if the
preferred alignment would overflow.`,
      },
    },
  },
};
