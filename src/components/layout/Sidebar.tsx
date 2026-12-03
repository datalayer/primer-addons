/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Sidebar`: a side of a set width beside the content, which takes the rest.
 * When the content would get narrower than `contentMin`, the two stack, each
 * the whole width — decided by the width of what holds them, with no
 * breakpoint, so it is right in a page, a panel or a dialog alike.
 */

import { forwardRef, type ReactNode } from 'react';
import { Box, type BoxStyleProps } from '../box/Box';
import { cssLength, type LayoutBoxProps, type LayoutGap, type LayoutLength } from './layoutProps';

export type SidebarProps = LayoutBoxProps<'gap'> & {
  /** What the side holds; the children are the content. */
  aside: ReactNode;
  /** Which side: `start` (the default, the left in a left-to-right page) or `end`. Stacked, a `start` side is above. */
  side?: 'start' | 'end';
  /** The side's width beside the content: 280px by default. */
  sideWidth?: LayoutLength;
  /** The narrowest the content gets before the two stack: `50%` by default. */
  contentMin?: LayoutLength;
  /** The space between the two: `3` (16px) by default. */
  gap?: LayoutGap;
  /** Across the row: `align-items`. `stretch` by default, so the two are the same height. */
  align?: BoxStyleProps['alignItems'];
};

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { aside, side = 'start', sideWidth = 280, contentMin = '50%', gap = 3, align, children, ...rest },
  ref,
) {
  const asideBox = (
    <Box data-layout-part="aside" flexGrow={1} flexBasis={cssLength(sideWidth)} minWidth={0}>
      {aside}
    </Box>
  );
  return (
    <Box ref={ref} display="flex" flexWrap="wrap" gap={gap} alignItems={align} {...rest}>
      {side === 'start' && asideBox}
      <Box data-layout-part="main" flexGrow={999} flexBasis={0} minWidth={`min(${cssLength(contentMin)}, 100%)`}>
        {children}
      </Box>
      {side === 'end' && asideBox}
    </Box>
  );
});
