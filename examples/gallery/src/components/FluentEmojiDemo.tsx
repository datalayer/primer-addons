/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Text } from '@primer/react';
import { Box, FACE_EMOJIS, FluentEmoji } from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

const EXAMPLES: Example[] = [
  {
    title: 'Sizes',
    caption: "Microsoft's Fluent drawing of an emoji, at size pixels, loaded on first draw; label names it for a screen reader (empty for decoration).",
    code: `<FluentEmoji emoji="🤖" size={20} />
<FluentEmoji emoji="🤖" size={40} />
<FluentEmoji emoji="🤖" size={72} label="Robot" />`,
    render: () => (
      <Row>
        <FluentEmoji emoji="🤖" size={20} />
        <FluentEmoji emoji="🤖" size={40} />
        <FluentEmoji emoji="🤖" size={72} label="Robot" />
      </Row>
    ),
  },
  {
    title: 'Not drawn: the system emoji, at the same size',
    caption: 'An emoji without a drawing is drawn as text in the same square, so a layout does not move.',
    code: `<FluentEmoji emoji="🦖" size={40} />`,
    render: () => (
      <Row>
        <FluentEmoji emoji="🦖" size={40} />
        <Text sx={{ color: 'fg.muted', fontSize: 1 }}>🦖 has no Fluent drawing here.</Text>
      </Row>
    ),
  },
  {
    title: 'Every face offered',
    caption: 'FACE_EMOJIS: the faces an application or a user may choose, each with its drawing.',
    code: `FACE_EMOJIS.map(emoji => <FluentEmoji key={emoji} emoji={emoji} size={32} />)`,
    render: () => (
      <Box display="flex" flexWrap="wrap" gap={2}>
        {FACE_EMOJIS.map(emoji => (
          <FluentEmoji key={emoji} emoji={emoji} size={32} />
        ))}
      </Box>
    ),
  },
];

export function FluentEmojiDemo() {
  return <Examples examples={EXAMPLES} />;
}
