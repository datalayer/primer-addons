/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Text } from '@primer/react';
import {
  Box,
  ScrollArea,
  ScrollbarStyles,
  SCROLLBAR_CLASS,
  scrollbarSx,
} from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

const LINES = Array.from({ length: 40 }, (_, i) => `Line ${i + 1}: the scrollbar stays thin and in the theme's colours.`);

const Lines = () => (
  <>
    {LINES.map(line => (
      <Text as="p" key={line} sx={{ m: 0, py: 1 }}>
        {line}
      </Text>
    ))}
  </>
);

const frame = { height: 180, border: '1px solid', borderColor: 'border.default', borderRadius: 2, p: 2 };

const EXAMPLES: Example[] = [
  {
    title: 'ScrollArea',
    caption: 'A Box that scrolls vertically with the discreet scrollbar, keeping its scroll to itself (overscroll-behavior: contain). Any sx is applied over it.',
    code: `<ScrollArea sx={{ height: 180 }}>
  {lines}
</ScrollArea>`,
    render: () => (
      <ScrollArea sx={frame}>
        <Lines />
      </ScrollArea>
    ),
  },
  {
    title: 'scrollbarSx on any Box',
    caption: 'The same scrollbar in a sx object, for a box that scrolls on its own terms (both directions here).',
    code: `<Box sx={{ overflow: 'auto', height: 180, ...scrollbarSx }}>
  {wideLines}
</Box>`,
    render: () => (
      <Box sx={{ ...frame, overflow: 'auto', ...scrollbarSx }}>
        <Box sx={{ width: 900 }}>
          <Lines />
        </Box>
      </Box>
    ),
  },
  {
    title: 'ScrollbarStyles and SCROLLBAR_CLASS',
    caption: 'A <style> for elements outside React\'s sx: those with the class by default, a selector, or every element of the application with global (rendered once at its root).',
    code: `<ScrollbarStyles global />            // the whole application
<ScrollbarStyles />                   // elements with SCROLLBAR_CLASS
<div className={SCROLLBAR_CLASS} style={{ overflow: 'auto' }}>…</div>`,
    render: () => (
      <>
        <ScrollbarStyles />
        <div className={SCROLLBAR_CLASS} style={{ height: 180, overflow: 'auto' }}>
          <Lines />
        </div>
      </>
    ),
  },
];

export function ScrollbarDemo() {
  return <Examples examples={EXAMPLES} />;
}
