/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useState } from 'react';
import { SegmentedControl } from '@primer/react';
import { BookIcon, PlayIcon, ToolsIcon } from '@primer/octicons-react';
import { Box, ViewTabs, type ViewTab } from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

type Section = 'overview' | 'runs' | 'tools' | 'settings';

function Basic() {
  const [open, setOpen] = useState<Section>('overview');
  const tabs: ViewTab<Section>[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'runs', label: 'Runs' },
    { id: 'tools', label: 'Tools' },
    { id: 'settings', label: 'Settings' },
  ];
  return (
    <Box>
      <ViewTabs label="Sections" tabs={tabs} value={open} onChange={setOpen} />
      <Box color="fg.muted" fontSize={1}>Open: {open}</Box>
    </Box>
  );
}

function WithEverything() {
  const [open, setOpen] = useState<Section>('runs');
  const tabs: ViewTab<Section>[] = [
    { id: 'overview', label: 'All', separatorAfter: true },
    { id: 'runs', label: 'Runs', leadingVisual: PlayIcon, count: 12 },
    { id: 'tools', label: 'Tools', leadingVisual: ToolsIcon, count: '24+' },
    { id: 'settings', label: 'Docs', leadingVisual: BookIcon, disabled: true, title: 'Coming soon' },
  ];
  return (
    <ViewTabs
      label="Activity"
      tabs={tabs}
      value={open}
      onChange={setOpen}
      mb={0}
      trailing={
        <SegmentedControl aria-label="Show as" size="small">
          <SegmentedControl.Button selected>Cards</SegmentedControl.Button>
          <SegmentedControl.Button>Table</SegmentedControl.Button>
        </SegmentedControl>
      }
    />
  );
}

const EXAMPLES: Example[] = [
  {
    title: 'Tabs over a view',
    caption: 'One row of tabs, the open one pressed. Arrow keys, Home and End move between them; label names them for a screen reader.',
    code: `const [open, setOpen] = useState('overview');
<ViewTabs
  label="Sections"
  tabs={[{ id: 'overview', label: 'Overview' }, { id: 'runs', label: 'Runs' }, …]}
  value={open}
  onChange={setOpen}
/>`,
    render: () => <Basic />,
  },
  {
    title: 'Icons, counts, a rule, a disabled tab and a trailing control',
    caption: 'leadingVisual and count beside a label (a number, or words such as 24+); separatorAfter sets an All apart from what it gathers; a disabled tab says why in its title; trailing puts a toggle at the right.',
    code: `<ViewTabs
  label="Activity"
  tabs={[
    { id: 'all', label: 'All', separatorAfter: true },
    { id: 'runs', label: 'Runs', leadingVisual: PlayIcon, count: 12 },
    { id: 'tools', label: 'Tools', leadingVisual: ToolsIcon, count: '24+' },
    { id: 'docs', label: 'Docs', disabled: true, title: 'Coming soon' },
  ]}
  value={open}
  onChange={setOpen}
  trailing={<SegmentedControl …/>}
/>`,
    render: () => <WithEverything />,
  },
];

export function ViewTabsDemo() {
  return <Examples examples={EXAMPLES} />;
}
