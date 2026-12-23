/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The gallery's Notice: standing information in a tone, as a wash or along
 * the leading edge, with an octicon, actions and a cross. Every colour and
 * corner is the theme's.
 */

import { useState, type ReactNode } from 'react';
import { Button } from '@primer/react';
import { AlertIcon, CheckCircleIcon, InfoIcon, StopIcon } from '@primer/octicons-react';
import { Box, Notice } from '@datalayer/primer-addons';
import { ExampleCode } from './BoxDemo';

type Example = {
  title: string;
  /** What it shows, in plain words. */
  caption: string;
  code: string;
  render: () => ReactNode;
};

const TONES = [
  { tone: 'neutral', icon: InfoIcon, title: 'Nothing was decided this week', says: 'Decisions show here as agents ask for them.' },
  { tone: 'accent', icon: InfoIcon, title: '5 tools say nothing of what they do', says: 'With no hint from its server, a tool is treated as one that writes.' },
  { tone: 'success', icon: CheckCircleIcon, title: 'Every requirement passes', says: 'The conformance tests ran an hour ago.' },
  { tone: 'attention', icon: AlertIcon, title: '3 tools changed since approved', says: 'Create Issue, Send Message, Delete File: asked about each time until approved again.' },
  { tone: 'danger', icon: StopIcon, title: '4 in 10 actions were denied', says: 'More than usual: look at what was asked.' },
] as const;

function Dismissed() {
  const [shown, setShown] = useState(0);
  return (
    <Box display="grid" gap={2}>
      <Notice
        key={shown}
        tone="attention"
        icon={AlertIcon}
        title="3 tools changed since approved"
        actions={<Button size="small">Review</Button>}
        onDismiss={() => undefined}
      >
        Asked about each time until approved again.
      </Notice>
      <Box>
        <Button size="small" variant="invisible" onClick={() => setShown(shown + 1)}>
          Show it again
        </Button>
      </Box>
    </Box>
  );
}

function Opened() {
  const [opened, setOpened] = useState(0);
  return (
    <Box display="grid" gap={2}>
      <Notice tone="attention" appearance="edge" icon={AlertIcon} title="2 actions wait for a person" onClick={() => setOpened(opened + 1)}>
        An action nobody answers in time is denied.
      </Notice>
      <Box as="p" m={0} fontSize={0} color="fg.muted">
        Opened {opened} {opened === 1 ? 'time' : 'times'}.
      </Box>
    </Box>
  );
}

const EXAMPLES: Example[] = [
  {
    title: 'The tones',
    caption:
      'A title, a sentence under it and an octicon, in one of five tones. The ground and the hairline are the tone\'s own in the theme, in light and dark.',
    code: `<Notice tone="attention" icon={AlertIcon} title="3 tools changed since approved">
  Create Issue, Send Message, Delete File: asked about each time until approved again.
</Notice>`,
    render: () => (
      <Box display="grid" gap={2}>
        {TONES.map(({ tone, icon, title, says }) => (
          <Notice key={tone} tone={tone} icon={icon} title={title}>
            {says}
          </Notice>
        ))}
      </Box>
    ),
  },
  {
    title: 'Along the edge',
    caption:
      '`appearance="edge"` keeps the page\'s surface and draws the tone along the leading edge: quieter, for several notices side by side.',
    code: `<Notice tone="danger" appearance="edge" icon={StopIcon} title="4 in 10 actions were denied">
  More than usual: look at what was asked.
</Notice>`,
    render: () => (
      <Box display="grid" gridTemplateColumns="repeat(auto-fit, minmax(260px, 1fr))" gap={2}>
        {TONES.map(({ tone, icon, title, says }) => (
          <Notice key={tone} tone={tone} appearance="edge" icon={icon} title={title}>
            {says}
          </Notice>
        ))}
      </Box>
    ),
  },
  {
    title: 'A sentence alone, a title alone',
    caption: 'Either part may be left out, and so may the octicon. A sentence with no title is read at the title\'s size.',
    code: `<Notice tone="accent" icon={InfoIcon}>Read only: an owner of the organization decides here.</Notice>
<Notice tone="success" title="Saved for every member" />`,
    render: () => (
      <Box display="grid" gap={2}>
        <Notice tone="accent" icon={InfoIcon}>
          Read only: an owner of the organization decides here.
        </Notice>
        <Notice tone="success" title="Saved for every member" />
      </Box>
    ),
  },
  {
    title: 'Actions and a cross',
    caption:
      '`actions` puts buttons or links after the text; they go under it when the notice is narrow. `onDismiss` shows a cross: the notice goes away, then the host is told.',
    code: `<Notice
  tone="attention"
  icon={AlertIcon}
  title="3 tools changed since approved"
  actions={<Button size="small">Review</Button>}
  onDismiss={() => remember('dismissed')}
>
  Asked about each time until approved again.
</Notice>`,
    render: () => <Dismissed />,
  },
  {
    title: 'A notice that opens what settles it',
    caption:
      '`onClick` makes the octicon and the text one button, reached by the keyboard; actions and the cross stay outside it.',
    code: `<Notice tone="attention" appearance="edge" icon={AlertIcon} title="2 actions wait for a person" onClick={openApprovals}>
  An action nobody answers in time is denied.
</Notice>`,
    render: () => <Opened />,
  },
];

export function NoticeDemo() {
  return (
    <Box display="grid" gap={4}>
      {EXAMPLES.map(example => (
        <Box as="section" key={example.title} aria-label={example.title} display="grid" gap={2}>
          <Box as="h3" m={0} fontSize={2} fontWeight="semibold">
            {example.title}
          </Box>
          <Box as="p" m={0} color="fg.muted" fontSize={1}>
            {example.caption}
          </Box>
          <Box p={3} border="1px solid" borderColor="border.default" borderRadius="card">
            {example.render()}
          </Box>
          <ExampleCode code={example.code} />
        </Box>
      ))}
    </Box>
  );
}
