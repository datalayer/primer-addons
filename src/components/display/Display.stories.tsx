/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Text } from '@primer/react';
import { Box } from '../box/Box';
import { AvatarSkeleton } from './AvatarSkeleton';
import { BusyDots } from './BusyDots';
import { CenteredSpinner } from './CenteredSpinner';
import { CodePreview } from './CodePreview';
import { HorizontalCenter } from './HorizontalCenter';
import { NotebookSkeleton } from './NotebookSkeleton';
import { VisuallyHidden } from './VisuallyHidden';

const meta = {
  title: 'Components/Display',
  component: CenteredSpinner,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof CenteredSpinner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Spinner: Story = {
  args: { message: 'Loading the runtimes…', size: 'medium' },
  render: args => (
    <Box p={3} bg="canvas.default">
      <CenteredSpinner {...args} />
    </Box>
  ),
};

export const Loading: Story = {
  render: () => (
    <Box p={3} bg="canvas.default" display="grid" gap={3}>
      <Text>Thinking<BusyDots ariaLabel="Thinking" /></Text>
      <Box display="flex" gap={2}>
        <AvatarSkeleton size={20} />
        <AvatarSkeleton size={40} />
      </Box>
      <NotebookSkeleton />
    </Box>
  ),
};

export const Helpers: Story = {
  render: () => (
    <Box p={3} bg="canvas.default" display="grid" gap={3}>
      <CodePreview code={'import pandas as pd\ndf = pd.read_csv("runs.csv")'} />
      <HorizontalCenter margin="8px"><Text>Centred</Text></HorizontalCenter>
      <Text>Hidden after this:<VisuallyHidden>read by a screen reader</VisuallyHidden></Text>
    </Box>
  ),
};
