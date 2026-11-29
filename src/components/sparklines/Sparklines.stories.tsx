/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '../box/Box';
import { Sparklines } from './Sparklines';
import { SparklinesLine } from './SparklinesLine';

const meta = {
  title: 'Components/Sparklines',
  component: Sparklines,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Sparklines>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Line: Story = {
  args: { data: [5, 10, 5, 20, 8, 15, 12, 18, 9, 22], width: 200, height: 48 },
  render: args => (
    <Box p={3} bg="canvas.default">
      <Sparklines {...args}>
        <SparklinesLine color="var(--fgColor-accent)" />
      </Sparklines>
    </Box>
  ),
};
