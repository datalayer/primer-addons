/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useState } from 'react';
import { SegmentedControl } from '@primer/react';
import {
  BookIcon,
  GearIcon,
  GraphIcon,
  PlayIcon,
  ToolsIcon,
} from '@primer/octicons-react';
import {
  Box,
  RouteTabs,
  ViewTabs,
  useTabParam,
  type RouteTab,
  type TabSearch,
  type ViewTab,
} from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

type Section = 'overview' | 'runs' | 'tools' | 'settings';

const SECTIONS: ViewTab<Section>[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'runs', label: 'Runs' },
  { id: 'tools', label: 'Tools' },
  { id: 'settings', label: 'Settings' },
];

function Basic() {
  const [open, setOpen] = useState<Section>('overview');
  return (
    <Box>
      <ViewTabs label="Sections" tabs={SECTIONS} value={open} onChange={setOpen} />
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

const MANY = [
  'Overview', 'Runs', 'Tools', 'Skills', 'Memory', 'Schedules', 'Channels',
  'Usage', 'Evals', 'Guardrails', 'Settings',
];

function Overflow() {
  const tabs: ViewTab[] = MANY.map(label => ({ id: label.toLowerCase(), label }));
  const [open, setOpen] = useState(tabs[0].id);
  const items: RouteTab[] = MANY.map(label => ({
    key: label.toLowerCase(),
    label,
    to: `/agent/${label.toLowerCase()}`,
  }));
  const [current, setCurrent] = useState(items[0].key);
  return (
    <Box display="grid" gap={3} maxWidth={360}>
      <ViewTabs label="Agent (wraps)" tabs={tabs} value={open} onChange={setOpen} mb={0} />
      <RouteTabs
        label="Agent (scrolls)"
        items={items}
        current={current}
        navigate={to => setCurrent(to.split('/').pop() ?? items[0].key)}
      />
    </Box>
  );
}

/**
 * The address as a router keeps it, for the gallery: the pair React Router's
 * `useSearchParams()` returns, held in state.
 */
function useGallerySearch(): TabSearch {
  const [search, setSearch] = useState(() => new URLSearchParams('view=cards'));
  return [search, next => setSearch(next)];
}

function InTheAddress() {
  const search = useGallerySearch();
  const [open, setOpen] = useTabParam<Section>(SECTIONS.map(tab => tab.id), search);
  const query = search[0].toString();
  return (
    <Box>
      <ViewTabs label="Sections" tabs={SECTIONS} value={open} onChange={setOpen} />
      <Box as="code" color="fg.muted" fontSize={1}>
        /agent{query ? `?${query}` : ''}
      </Box>
    </Box>
  );
}

function Routes() {
  const items: RouteTab[] = [
    { key: 'overview', label: 'Overview', to: '/benchmarks/swe' },
    { key: 'runs', label: 'Runs', to: '/benchmarks/swe/runs', count: 12, icon: PlayIcon },
    { key: 'reports', label: 'Reports', to: '/benchmarks/swe/reports', count: 0, icon: GraphIcon },
    { key: 'settings', label: 'Settings', to: '/benchmarks/swe/settings', icon: GearIcon },
  ];
  const [path, setPath] = useState(items[0].to);
  const current = items.find(item => item.to === path)?.key ?? items[0].key;
  return (
    <Box>
      <RouteTabs label="Benchmark" items={items} current={current} navigate={setPath} />
      <Box as="code" color="fg.muted" fontSize={1}>{path}</Box>
    </Box>
  );
}

const EXAMPLES: Example[] = [
  {
    title: 'Tabs over a view',
    caption: 'ViewTabs: one row of tabs, the open one pressed. Arrow keys, Home and End move between them; label names them for a screen reader.',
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
  {
    title: 'The open tab in the address',
    caption: 'useTabParam keeps the open tab under ?tab= (or the parameter it is given): the first tab when the address names none or one it does not know, and dropped from the address when the first is chosen. It has no router of its own: hand it the pair React Router’s useSearchParams() returns. Here the pair is held in state, the other parameters kept.',
    code: `import { useSearchParams } from 'react-router-dom';
import { ViewTabs, useTabParam } from '@datalayer/primer-addons';

const [open, setOpen] = useTabParam(['overview', 'runs', 'tools', 'settings'], useSearchParams());
// Another parameter than ?tab=:
const [part, setPart] = useTabParam(PART_IDS, useSearchParams(), 'part');

<ViewTabs label="Sections" tabs={SECTIONS} value={open} onChange={setOpen} />`,
    render: () => <InTheAddress />,
  },
  {
    title: 'Tabs that are routes',
    caption: 'RouteTabs: each tab an address, underlined when open, its icon and count (a number only) beside the label. The host navigates: navigate is called with the chosen tab’s to, and current names the open one.',
    code: `const navigate = useNavigate();
<RouteTabs
  label="Benchmark"
  items={[
    { key: 'overview', label: 'Overview', to: '/benchmarks/swe' },
    { key: 'runs', label: 'Runs', to: '/benchmarks/swe/runs', count: 12, icon: PlayIcon },
    …
  ]}
  current="overview"
  navigate={navigate}
/>`,
    render: () => <Routes />,
  },
  {
    title: 'More tabs than room',
    caption: 'In a narrow column ViewTabs wraps to a second row, every tab in sight; RouteTabs keeps one row and scrolls sideways.',
    code: `<ViewTabs label="Agent" tabs={MANY_TABS} value={open} onChange={setOpen} />
<RouteTabs label="Agent" items={MANY_ROUTES} current={current} navigate={navigate} />`,
    render: () => <Overflow />,
  },
];

export function TabsDemo() {
  return <Examples examples={EXAMPLES} />;
}
