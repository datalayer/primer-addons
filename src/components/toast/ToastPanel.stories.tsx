/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@primer/react';
import { Box } from '../box/Box';
import { ToastPanel } from './ToastPanel';
import { defaultAutoClose, toastQueue, type ToastVariant } from './toastQueue';

const meta = {
  title: 'Components/ToastPanel',
  component: ToastPanel,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ToastPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

const push = (variant: ToastVariant, message: string) =>
  toastQueue.push({ variant, message, autoClose: defaultAutoClose(variant) });

export const Toasts: Story = {
  render: () => (
    <Box p={3} bg="canvas.default" display="flex" gap={2}>
      <Button onClick={() => push('info', 'The runtime is starting.')}>Info</Button>
      <Button onClick={() => push('success', 'Saved.')}>Success</Button>
      <Button onClick={() => push('warning', 'Credits are running low.')}>Warning</Button>
      <Button variant="danger" onClick={() => push('error', 'The request failed.')}>Error</Button>
      <ToastPanel />
    </Box>
  ),
};
