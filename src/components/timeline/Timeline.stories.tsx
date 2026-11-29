/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '../box/Box';
import { Timeline } from './Timeline';

const meta = {
  title: 'Components/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Timeline>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Steps: Story = {
  args: {
    items: [
      { id: '1', title: 'Requested', status: 'done', timestamp: '09:00' },
      { id: '2', title: 'Approved', status: 'done', timestamp: '09:12', subtitle: 'By the owner' },
      { id: '3', title: 'Deploying', status: 'current', timestamp: '09:15' },
      { id: '4', title: 'Tests', status: 'failed' },
      { id: '5', title: 'Live', status: 'pending' },
    ],
  },
  render: args => (
    <Box p={3} bg="canvas.default">
      <Timeline {...args} />
    </Box>
  ),
};
