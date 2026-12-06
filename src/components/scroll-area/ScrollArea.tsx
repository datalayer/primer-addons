/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { forwardRef, type ComponentProps } from 'react';
import { Box } from '../box/Box';
import { withScrollbarSx } from './scrollbar';

export type ScrollAreaProps = ComponentProps<typeof Box>;

/**
 * A Box that scrolls (vertically by default) with the discreet scrollbar
 * (`scrollbarSx`), its scroll kept to itself. Any `sx` given is applied
 * over it, a `scrollbarWidth` or `scrollbarColor` included (`withScrollbarSx`).
 */
export const ScrollArea = forwardRef<HTMLElement, ScrollAreaProps>(function ScrollArea({ sx, ...props }, ref) {
  return (
    <Box
      ref={ref as never}
      {...props}
      sx={{ overflowY: 'auto', overscrollBehavior: 'contain', ...withScrollbarSx(sx as object | undefined) }}
    />
  );
});

export default ScrollArea;
