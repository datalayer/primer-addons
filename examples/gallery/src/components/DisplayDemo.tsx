/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Text } from '@primer/react';
import {
  AvatarSkeleton,
  Box,
  BusyDots,
  CenteredSpinner,
  CodePreview,
  HorizontalCenter,
  NotebookSkeleton,
  Placeholder,
  VisuallyHidden,
} from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

const LOADING: Example[] = [
  {
    title: 'Busy dots',
    caption: 'Three dots after a word while something is at work; ariaLabel says what to a screen reader.',
    code: `<Text>Thinking<BusyDots ariaLabel="Thinking" /></Text>
<BusyDots color="accent.fg" fontSize={3} intervalMs={250} />`,
    render: () => (
      <Row>
        <Text>Thinking<BusyDots ariaLabel="Thinking" /></Text>
        <BusyDots color="accent.fg" fontSize={3} intervalMs={250} />
      </Row>
    ),
  },
  {
    title: 'Centered spinner',
    caption: 'A spinner in the middle of its space, its message beside it; size small, medium or large.',
    code: `<CenteredSpinner message="Loading the runtimes…" />
<CenteredSpinner size="small" />`,
    render: () => (
      <Box display="grid" gridTemplateColumns="1fr 1fr" gap={3}>
        <CenteredSpinner message="Loading the runtimes…" />
        <CenteredSpinner size="small" message="Small" />
      </Box>
    ),
  },
  {
    title: 'Skeletons',
    caption: 'The shape of what is coming, in the theme: an avatar at a size, and a notebook.',
    code: `<AvatarSkeleton size={40} />
<NotebookSkeleton />`,
    render: () => (
      <Box display="grid" gap={3}>
        <Row>
          <AvatarSkeleton size={20} />
          <AvatarSkeleton size={40} />
          <AvatarSkeleton size={64} />
        </Row>
        <NotebookSkeleton />
      </Box>
    ),
  },
];

const HELPERS: Example[] = [
  {
    title: 'Code preview',
    caption: 'Code shown as it is, wrapped, small.',
    code: `<CodePreview code={source} />`,
    render: () => <CodePreview code={'import pandas as pd\ndf = pd.read_csv("runs.csv")\ndf.groupby("agent").size()'} />,
  },
  {
    title: 'Horizontal center',
    caption: 'Its children centred on one line, with a margin.',
    code: `<HorizontalCenter margin="8px"><Text>Centred</Text></HorizontalCenter>`,
    render: () => (
      <HorizontalCenter margin="8px">
        <Text>Centred</Text>
      </HorizontalCenter>
    ),
  },
  {
    title: 'Visually hidden',
    caption: 'Read by a screen reader, not drawn; isVisible draws it again.',
    code: `<VisuallyHidden>Sorted by name</VisuallyHidden>
<VisuallyHidden isVisible>Shown</VisuallyHidden>`,
    render: () => (
      <Row>
        <Text>Hidden after this:</Text>
        <VisuallyHidden>Sorted by name</VisuallyHidden>
        <VisuallyHidden isVisible>and this one is visible</VisuallyHidden>
      </Row>
    ),
  },
  {
    title: 'Placeholder',
    caption: 'Draws nothing: it holds the place of a component still to come.',
    code: `<Placeholder />`,
    render: () => (
      <Row>
        <Placeholder />
        <Text sx={{ color: 'fg.muted', fontSize: 1 }}>(nothing is drawn)</Text>
      </Row>
    ),
  },
];

export function LoadingDemo() {
  return <Examples examples={LOADING} />;
}

export function DisplayHelpersDemo() {
  return <Examples examples={HELPERS} />;
}
