/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '../box/Box';
import { AdminLabel, AlphaLabel, DefaultLabel, SoonLabel, StatusLabel } from './StatusLabels';
import { VisibilityLabel } from './VisibilityLabel';

const meta = {
  title: 'Components/StatusLabel',
  component: StatusLabel,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof StatusLabel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Tone: Story = {
  args: { tone: 'success', children: 'live' },
  render: args => (
    <Box p={3} bg="canvas.default">
      <StatusLabel {...args} />
    </Box>
  ),
};

export const Named: Story = {
  args: { tone: 'accent' },
  render: () => (
    <Box p={3} bg="canvas.default" display="flex" gap={2} alignItems="center">
      <AlphaLabel />
      <AdminLabel />
      <DefaultLabel />
      <SoonLabel />
      <VisibilityLabel isPublic />
      <VisibilityLabel isPublic={false} />
    </Box>
  ),
};
