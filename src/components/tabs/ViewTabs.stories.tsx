/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { PlayIcon, ToolsIcon } from '@primer/octicons-react';
import { Box } from '../box/Box';
import { ViewTabs, type ViewTab } from './ViewTabs';

const meta = {
  title: 'Components/ViewTabs',
  component: ViewTabs,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ViewTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const TABS: ViewTab[] = [
  { id: 'all', label: 'All', separatorAfter: true },
  { id: 'runs', label: 'Runs', leadingVisual: PlayIcon, count: 12 },
  { id: 'tools', label: 'Tools', leadingVisual: ToolsIcon, count: '24+' },
  { id: 'docs', label: 'Docs', disabled: true, title: 'Coming soon' },
];

const Stateful = (props: { tabs: ReadonlyArray<ViewTab> }) => {
  const [open, setOpen] = useState(props.tabs[0].id);
  return (
    <Box p={3} bg="canvas.default">
      <ViewTabs label="Sections" tabs={props.tabs} value={open} onChange={setOpen} />
    </Box>
  );
};

export const Default: Story = {
  args: { label: 'Sections', tabs: TABS, value: 'all', onChange: () => undefined },
  render: args => <Stateful tabs={args.tabs} />,
};
