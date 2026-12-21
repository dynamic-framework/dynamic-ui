import { Meta, StoryObj } from '@storybook/react-vite';
import { toast as reactToast } from 'react-hot-toast/headless';

import { DContextProvider } from '../../src';
import DButton from '../../src/components/DButton';
import DToastContainer from '../../src/components/DToastContainer';
import useDToast from '../../src/components/DToastContainer/useDToast';
import { PREFIX_BS } from '../../src/components/config';

import type { DToastContainerProps } from '../../src';

const meta = {
  title: 'Design System/Components/Toast/Container',
  component: DToastContainer,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `
The render target of the toasts dispatched with **\`useDToast\`**. Place it once near the root of your application, inside **\`DContextProvider\`**.

It reads the toasts from the headless entry of react-hot-toast and positions and animates them with the static stylesheet only: it writes no rule to the document at runtime, so it works under a Content Security Policy without \`'unsafe-inline'\`.

Use the controls to compare the six positions, \`reverseOrder\` and \`gutter\`: dispatch several toasts and watch where the newest one lands.

## CSS Variables

| Variable                                               | Classes              | Type            | Description                                  |
|--------------------------------------------------------|----------------------|-----------------|----------------------------------------------|
| --${PREFIX_BS}toast-container-offset                     | .d-toast-container   | css length unit | Distance from the edges of the viewport      |
| --${PREFIX_BS}toast-container-gutter                     | .d-toast-container   | css length unit | Gap between stacked toasts, set by \`gutter\`  |
| --${PREFIX_BS}toast-container-z-index                    | .d-toast-container   | number          | Stacking order of the container              |
| --${PREFIX_BS}toast-item-animation-duration              | .d-toast-container   | css time        | Length of the enter and exit animations      |
| --${PREFIX_BS}toast-item-animation-distance              | .d-toast-container   | css length unit | Distance the toast travels while it animates |
| --${PREFIX_BS}toast-item-animation-timing-function       | .d-toast-container   | css easing      | Easing of the enter and exit animations      |
        `,
      },
    },
  },
  argTypes: {
    position: {
      control: 'select',
      options: [
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ],
      table: { defaultValue: { summary: 'bottom-center' }, category: 'Layout' },
    },
    reverseOrder: {
      control: 'boolean',
      table: { defaultValue: { summary: 'false' }, category: 'Layout' },
    },
    gutter: {
      control: 'number',
      table: { defaultValue: { summary: '8' }, category: 'Layout' },
    },
    containerClassName: {
      control: 'text',
      table: { category: 'Appearance' },
    },
    containerStyle: {
      control: 'object',
      table: { category: 'Appearance' },
    },
    toastOptions: {
      control: 'object',
      table: { category: 'Behavior' },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof DToastContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

function ToastDispatcher() {
  const { toast } = useDToast();

  return (
    // Centered so the toasts of the six positions never land on the buttons.
    <div className="d-flex flex-wrap justify-content-center align-items-center gap-2 p-5" style={{ minHeight: '80vh' }}>
      <DButton
        text="Show toast"
        onClick={() => toast({
          title: 'Transfer sent',
          icon: 'CircleCheck',
          color: 'success',
          role: 'status',
        })}
      />
      <DButton
        text="Show toast with description"
        variant="outline"
        onClick={() => toast({
          title: 'Transfer sent',
          description: 'The money arrives within the next 24 hours.',
          timestamp: 'just now',
          icon: 'CircleCheck',
          role: 'status',
        })}
      />
      <DButton
        text="Show toast that stays"
        variant="outline"
        onClick={() => toast(
          { title: 'Dismiss me', icon: 'Info', role: 'status' },
          { duration: Infinity },
        )}
      />
      <DButton
        text="Dismiss all"
        variant="link"
        color="secondary"
        onClick={() => reactToast.dismiss()}
      />
    </div>
  );
}

export const Default: Story = {
  render: (args: DToastContainerProps) => (
    <DContextProvider>
      <ToastDispatcher />
      <DToastContainer {...args} />
    </DContextProvider>
  ),
  args: {
    position: 'bottom-center',
    reverseOrder: false,
    gutter: 8,
  },
};
