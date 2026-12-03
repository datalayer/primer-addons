/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Split`: two panes side by side, sharing the width by a ratio, and one
 * above the other when what holds them is narrower than `collapseBelow` —
 * the holder's width, not the screen's, with no breakpoint.
 */

import { Children, forwardRef } from 'react';
import { Box, type BoxStyleProps } from '../box/Box';
import { cssLength, type LayoutBoxProps, type LayoutGap, type LayoutLength } from './layoutProps';

export type SplitProps = LayoutBoxProps<'gap'> & {
  /** How the panes share the width: `[1, 1]` by default, `[2, 1]` for two thirds and one. */
  ratio?: readonly [number, number];
  /** The holder's width under which the panes stack: 544px by default. */
  collapseBelow?: LayoutLength;
  /** The space between the panes: `3` (16px) by default. */
  gap?: LayoutGap;
  /** Across the row: `align-items`. `stretch` by default. */
  align?: BoxStyleProps['alignItems'];
};

/**
 * The basis that switches a row to a column: far below zero (so nothing)
 * while the holder is wider than the threshold, far above its width (so a
 * line each) once it is narrower.
 */
export const switchBasis = (threshold: LayoutLength): string => `calc((${cssLength(threshold)} - 100%) * 999)`;

export const Split = forwardRef<HTMLElement, SplitProps>(function Split(
  { ratio = [1, 1], collapseBelow = 544, gap = 3, align, children, ...rest },
  ref,
) {
  const basis = switchBasis(collapseBelow);
  return (
    <Box ref={ref} display="flex" flexWrap="wrap" gap={gap} alignItems={align} {...rest}>
      {Children.toArray(children).map((child, index) => (
        <Box key={index} data-layout-part="pane" flexGrow={ratio[index] ?? 1} flexBasis={basis} minWidth={0}>
          {child}
        </Box>
      ))}
    </Box>
  );
});
