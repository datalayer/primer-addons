/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Text } from '@primer/react';
import {
  AdminLabel,
  AlphaLabel,
  DefaultLabel,
  SoonLabel,
  StatusLabel,
  VisibilityLabel,
} from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

const EXAMPLES: Example[] = [
  {
    title: 'Named status labels',
    caption: 'The small pills that qualify an entry, one lowercase word each, so alpha looks the same in a menu, on a card and in a row.',
    code: `<AlphaLabel /> <AdminLabel /> <DefaultLabel /> <SoonLabel />`,
    render: () => (
      <Row>
        <AlphaLabel />
        <AdminLabel />
        <DefaultLabel />
        <SoonLabel />
      </Row>
    ),
  },
  {
    title: 'Any word, in a tone',
    caption: 'StatusLabel takes the tone (accent, attention, success, neutral) and the word; size large for a heading.',
    code: `<StatusLabel tone="accent">new</StatusLabel>
<StatusLabel tone="attention">paused</StatusLabel>
<StatusLabel tone="success">live</StatusLabel>
<StatusLabel tone="neutral" size="large">draft</StatusLabel>`,
    render: () => (
      <Row>
        <StatusLabel tone="accent">new</StatusLabel>
        <StatusLabel tone="attention">paused</StatusLabel>
        <StatusLabel tone="success">live</StatusLabel>
        <StatusLabel tone="neutral">draft</StatusLabel>
        <StatusLabel tone="success" size="large">live</StatusLabel>
      </Row>
    ),
  },
  {
    title: 'Visibility',
    caption: 'Public or Private after a name; nothing while it is not known (undefined).',
    code: `<Text>Notebook</Text><VisibilityLabel isPublic />
<Text>Notebook</Text><VisibilityLabel isPublic={false} />`,
    render: () => (
      <Row>
        <Text>Shared notebook<VisibilityLabel isPublic /></Text>
        <Text>My notebook<VisibilityLabel isPublic={false} /></Text>
        <Text>Loading<VisibilityLabel isPublic={undefined} /></Text>
      </Row>
    ),
  },
];

export function LabelsDemo() {
  return <Examples examples={EXAMPLES} />;
}
