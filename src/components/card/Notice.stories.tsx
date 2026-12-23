/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@primer/react';
import { AlertIcon, CheckCircleIcon, InfoIcon, StopIcon } from '@primer/octicons-react';
import { Box, Notice } from '../..';

const meta = {
  title: 'Components/Notice',
  component: Notice,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    tone: { control: 'select', options: ['neutral', 'accent', 'success', 'attention', 'danger'] },
    appearance: { control: 'inline-radio', options: ['wash', 'edge'] },
  },
} satisfies Meta<typeof Notice>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tone: 'attention',
    icon: AlertIcon,
    title: '3 tools changed since approved',
    children: 'Create Issue, Send Message, Delete File: asked about each time until approved again.',
  },
  render: args => (
    <Box p={3} bg="canvas.default" maxWidth={560}>
      <Notice {...args} />
    </Box>
  ),
};

const TONES = [
  { tone: 'neutral', icon: InfoIcon, title: 'Nothing was decided this week', says: 'Decisions show here as agents ask for them.' },
  { tone: 'accent', icon: InfoIcon, title: '5 tools say nothing of what they do', says: 'With no hint from its server, a tool is treated as one that writes.' },
  { tone: 'success', icon: CheckCircleIcon, title: 'Every requirement passes', says: 'The conformance tests ran an hour ago.' },
  { tone: 'attention', icon: AlertIcon, title: '3 tools changed since approved', says: 'Asked about each time until approved again.' },
  { tone: 'danger', icon: StopIcon, title: '4 in 10 actions were denied', says: 'More than usual: look at what was asked.' },
] as const;

/** The five tones, as a wash. */
export const Tones: Story = {
  render: () => (
    <Box p={3} bg="canvas.default" display="grid" gap={2} maxWidth={560}>
      {TONES.map(({ tone, icon, title, says }) => (
        <Notice key={tone} tone={tone} icon={icon} title={title}>
          {says}
        </Notice>
      ))}
    </Box>
  ),
};

/** The five tones along the leading edge, on the page's surface. */
export const Edge: Story = {
  render: () => (
    <Box p={3} bg="canvas.default" display="grid" gap={2} maxWidth={560}>
      {TONES.map(({ tone, icon, title, says }) => (
        <Notice key={tone} tone={tone} appearance="edge" icon={icon} title={title}>
          {says}
        </Notice>
      ))}
    </Box>
  ),
};

/** Actions after the text, and a cross that takes the notice away. */
export const ActionsAndDismiss: Story = {
  render: () => (
    <Box p={3} bg="canvas.default" display="grid" gap={2} maxWidth={640}>
      <Notice
        tone="attention"
        icon={AlertIcon}
        title="3 tools changed since approved"
        actions={<Button size="small">Review</Button>}
        onDismiss={() => undefined}
      >
        Asked about each time until approved again.
      </Notice>
      <Notice tone="accent" icon={InfoIcon} onDismiss={() => undefined}>
        A sentence alone, with no title.
      </Notice>
    </Box>
  ),
};

/** The icon and the text as one button: a notice that opens what settles it. */
export const Clickable: Story = {
  render: () => (
    <Box p={3} bg="canvas.default" maxWidth={560}>
      <Notice tone="attention" icon={AlertIcon} title="2 actions wait for a person" onClick={() => window.alert('opened')}>
        An action nobody answers in time is denied.
      </Notice>
    </Box>
  ),
};
