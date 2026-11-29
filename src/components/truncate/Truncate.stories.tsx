/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '../box/Box';
import { Truncate } from './Truncate';

const LONG = 'datalayer-agent-runtime-with-a-very-long-name-7f3a9c2e';

const meta = {
  title: 'Components/Truncate',
  component: Truncate,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Truncate>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: LONG, children: LONG, maxWidth: 160 },
  render: args => (
    <Box p={3} bg="canvas.default">
      <Truncate {...args} />
    </Box>
  ),
};

export const Expandable: Story = {
  args: { title: LONG, children: LONG, expandable: true },
  render: args => (
    <Box p={3} bg="canvas.default">
      <Truncate {...args} />
    </Box>
  ),
};
