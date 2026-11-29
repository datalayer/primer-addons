/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '../box/Box';
import { AnimatedText } from './AnimatedText';

const meta = {
  title: 'Components/AnimatedText',
  component: AnimatedText,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AnimatedText>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Words: Story = {
  args: { prefix: 'Agents that ', words: ['analyse', 'report', 'alert'], suffix: ' for you.', color: 'accent' },
  render: args => (
    <Box p={3} bg="canvas.default" fontSize={4}>
      <AnimatedText {...args} />
    </Box>
  ),
};

export const Parts: Story = {
  args: {
    parts: ['Run ', { words: ['notebooks', 'agents'], color: 'success' }, ' on ', { words: ['GPUs', 'CPUs'], color: 'done' }],
    intervalMs: 1800,
  },
  render: args => (
    <Box p={3} bg="canvas.default" fontSize={3}>
      <AnimatedText {...args} />
    </Box>
  ),
};
