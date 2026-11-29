/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '../box/Box';
import { FACE_EMOJIS } from './faceEmojis';
import { FluentEmoji } from './FluentEmoji';

const meta = {
  title: 'Components/FluentEmoji',
  component: FluentEmoji,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FluentEmoji>;

export default meta;

type Story = StoryObj<typeof meta>;

export const One: Story = {
  args: { emoji: '🤖', size: 72 },
  render: args => (
    <Box p={3} bg="canvas.default">
      <FluentEmoji {...args} />
    </Box>
  ),
};

export const Faces: Story = {
  args: { emoji: '👀', size: 32 },
  render: args => (
    <Box p={3} bg="canvas.default" display="flex" flexWrap="wrap" gap={2}>
      {FACE_EMOJIS.map(emoji => (
        <FluentEmoji key={emoji} emoji={emoji} size={args.size} />
      ))}
    </Box>
  ),
};
