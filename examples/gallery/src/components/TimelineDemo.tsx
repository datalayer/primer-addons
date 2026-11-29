/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Text } from '@primer/react';
import { Timeline, type TimelineItem } from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

const ITEMS: TimelineItem[] = [
  { id: '1', title: 'Requested', status: 'done', timestamp: '2026-11-29T09:00:00Z' },
  { id: '2', title: 'Approved', status: 'done', timestamp: '2026-11-29T09:12:00Z', subtitle: 'By the owner' },
  { id: '3', title: 'Deploying', status: 'current', timestamp: '2026-11-29T09:15:00Z' },
  { id: '4', title: 'Live', status: 'pending' },
];

const FAILED: TimelineItem[] = [
  { id: '1', title: 'Built', status: 'done' },
  { id: '2', title: 'Tests', status: 'failed', subtitle: <Text sx={{ color: 'danger.fg' }}>3 failed</Text> },
  { id: '3', title: 'Note', status: 'neutral', subtitle: 'Retry when fixed' },
];

const EXAMPLES: Example[] = [
  {
    title: 'Steps over time',
    caption: 'Each item a dot and a line in the colour of its status: done, current, pending, failed or neutral. renderTimestamp formats the time.',
    code: `<Timeline
  items={[
    { id: '1', title: 'Requested', status: 'done', timestamp },
    { id: '3', title: 'Deploying', status: 'current', timestamp },
    { id: '4', title: 'Live', status: 'pending' },
  ]}
  renderTimestamp={value => value && new Date(value).toLocaleTimeString()}
/>`,
    render: () => (
      <Timeline items={ITEMS} renderTimestamp={value => (value ? new Date(value).toLocaleTimeString() : null)} />
    ),
  },
  {
    title: 'Failed and neutral',
    caption: 'subtitle takes any node.',
    code: `<Timeline items={[{ id: '2', title: 'Tests', status: 'failed', subtitle: <Text>3 failed</Text> }, …]} />`,
    render: () => <Timeline items={FAILED} />,
  },
];

export function TimelineDemo() {
  return <Examples examples={EXAMPLES} />;
}
