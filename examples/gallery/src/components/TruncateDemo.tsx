/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Text } from '@primer/react';
import { Box, Truncate } from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

const LONG = 'datalayer-agent-runtime-with-a-very-long-name-7f3a9c2e';

const EXAMPLES: Example[] = [
  {
    title: 'Cut at a width',
    caption: 'One line, cut with an ellipsis at maxWidth (125px by default; a number is pixels, a string any CSS length). title is the whole text, in the tooltip.',
    code: `<Truncate title={name}>{name}</Truncate>
<Truncate title={name} maxWidth={240}>{name}</Truncate>
<Truncate title={name} maxWidth="50%">{name}</Truncate>`,
    render: () => (
      <Box display="grid" gap={2}>
        <Truncate title={LONG}>{LONG}</Truncate>
        <Truncate title={LONG} maxWidth={240}>{LONG}</Truncate>
        <Truncate title={LONG} maxWidth="50%">{LONG}</Truncate>
      </Box>
    ),
  },
  {
    title: 'Inline and expandable',
    caption: 'inline draws it beside other text; expandable shows the whole of it on hover.',
    code: `<Text>Runtime <Truncate inline title={name} maxWidth={160}>{name}</Truncate> is ready.</Text>
<Truncate expandable title={name}>{name}</Truncate>`,
    render: () => (
      <Box display="grid" gap={2}>
        <Text>
          Runtime <Truncate inline title={LONG} maxWidth={160}>{LONG}</Truncate> is ready.
        </Text>
        <Truncate expandable title={LONG}>{LONG}</Truncate>
      </Box>
    ),
  },
  {
    title: 'With sx, container queries included',
    caption: "sx is primer-addons' Box sx: nested selectors, @media and @container. Here the width follows the card the text is in.",
    code: `<Box sx={{ containerType: 'inline-size' }}>
  <Truncate title={name} maxWidth="none"
    sx={{ maxWidth: '120px', '@container (min-width: 480px)': { maxWidth: '360px' } }}>
    {name}
  </Truncate>
</Box>`,
    render: () => (
      <Box sx={{ containerType: 'inline-size' }}>
        <Truncate
          title={LONG}
          maxWidth="none"
          sx={{ maxWidth: '120px', '@container (min-width: 480px)': { maxWidth: '360px' }, color: 'accent.fg' }}
        >
          {LONG}
        </Truncate>
      </Box>
    ),
  },
];

export function TruncateDemo() {
  return <Examples examples={EXAMPLES} />;
}
