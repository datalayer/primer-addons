/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { GearIcon, GraphIcon, PlayIcon } from '@primer/octicons-react';
import { Box } from '../box/Box';
import { RouteTabs, type RouteTab } from './RouteTabs';

const meta = {
  title: 'Components/RouteTabs',
  component: RouteTabs,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof RouteTabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const ITEMS: RouteTab[] = [
  { key: 'overview', label: 'Overview', to: '/benchmarks/swe' },
  { key: 'runs', label: 'Runs', to: '/benchmarks/swe/runs', count: 12, icon: PlayIcon },
  { key: 'reports', label: 'Reports', to: '/benchmarks/swe/reports', count: 0, icon: GraphIcon },
  { key: 'settings', label: 'Settings', to: '/benchmarks/swe/settings', icon: GearIcon },
];

const Routed = (props: { items: ReadonlyArray<RouteTab> }) => {
  const [path, setPath] = useState(props.items[0].to);
  const current = props.items.find(item => item.to === path)?.key ?? props.items[0].key;
  return (
    <Box p={3} bg="canvas.default">
      <RouteTabs label="Benchmark" items={props.items} current={current} navigate={setPath} />
      <Box as="code" color="fg.muted" fontSize={1}>{path}</Box>
    </Box>
  );
};

export const Default: Story = {
  args: { label: 'Benchmark', items: ITEMS, current: 'overview', navigate: () => undefined },
  render: args => <Routed items={args.items} />,
};
