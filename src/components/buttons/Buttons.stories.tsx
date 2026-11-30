/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { CopyIcon, LinkIcon, SyncIcon } from '@primer/octicons-react';
import { Box } from '../box/Box';
import { CopyToClipboardButton } from './CopyToClipboardButton';
import { DownloadCSVButton } from './DownloadCSVButton';
import { DownloadJsonButton } from './DownloadJsonButton';
import { LongActionButton } from './LongActionButton';
import { SplitButton } from './SplitButton';
import { UploadButton, UploadIconButton } from './UploadButton';

const meta = {
  title: 'Components/Buttons',
  component: CopyToClipboardButton,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof CopyToClipboardButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

export const CopyToClipboard: Story = {
  args: { value: 'dla_3f9c2e7d8b1a21e', ariaLabel: 'Copy the key' },
  render: args => (
    <Box p={3} bg="canvas.default">
      <CopyToClipboardButton {...args} />
    </Box>
  ),
};

export const AllButtons: Story = {
  args: { value: 'copied' },
  render: args => (
    <Box p={3} bg="canvas.default" display="flex" gap={3} alignItems="center">
      <CopyToClipboardButton {...args} />
      <LongActionButton label="Refresh" icon={SyncIcon} onClick={() => wait(2000)} />
      <UploadButton label="Upload" upload={() => wait(100)} />
      <UploadIconButton label="Upload a file" upload={() => wait(100)} />
      <DownloadCSVButton data={[{ name: 'alpha', runs: 12 }]} fileName="runs" />
      <DownloadJsonButton data={[{ name: 'alpha', runs: 12 }]} fileName="runs" />
    </Box>
  ),
};

export const Split: Story = {
  args: { value: 'copied' },
  render: () => (
    <Box p={3} bg="canvas.default">
      <SplitButton
        aria-label="Copy"
        menuLabel="Copy options"
        options={[
          { value: 'text', label: 'Copy', icon: CopyIcon },
          { value: 'link', label: 'Copy link', icon: LinkIcon },
          { value: 'clear', label: 'Clear', action: true, variant: 'danger' },
        ]}
      />
    </Box>
  ),
};
