/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '../box/Box';
import { ProgressRing } from './ProgressRing';
import { SpinnerBar } from './SpinnerBar';
import { Timer } from './Timer';

const meta = {
  title: 'Components/ProgressRing',
  component: ProgressRing,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ProgressRing>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ring: Story = {
  args: { progress: 60, title: '60% used', width: 48, height: 48 },
  render: args => (
    <Box p={3} bg="canvas.default">
      <ProgressRing {...args} />
    </Box>
  ),
};

export const TimerAndSpinnerBar: Story = {
  args: { progress: 0 },
  render: () => (
    <Box p={3} bg="canvas.default" display="grid" gap={3}>
      <Timer duration={30} />
      <SpinnerBar />
    </Box>
  ),
};
