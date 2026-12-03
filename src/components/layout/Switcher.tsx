/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Switcher`: children in one row of equal shares, or in one column — never
 * something between. The row holds while what holds it is at least
 * `threshold` wide (the holder's width, with no breakpoint) and while there
 * are no more than `limit` children.
 */

import { forwardRef } from 'react';
import { Box } from '../box/Box';
import { type LayoutBoxProps, type LayoutGap, type LayoutLength } from './layoutProps';
import { switchBasis } from './Split';

export type SwitcherProps = LayoutBoxProps<'gap'> & {
  /** The holder's width under which the row becomes a column: 544px by default. */
  threshold?: LayoutLength;
  /** The most children a row takes; with more, they stack at any width. No limit by default. */
  limit?: number;
  /** The space between two children: `3` (16px) by default. */
  gap?: LayoutGap;
};

export const Switcher = forwardRef<HTMLElement, SwitcherProps>(function Switcher(
  { threshold = 544, limit, gap = 3, sx, ...rest },
  ref,
) {
  const over = limit && limit > 0 ? `& > :nth-last-child(n+${Math.floor(limit) + 1})` : undefined;
  return (
    <Box
      ref={ref}
      display="flex"
      flexWrap="wrap"
      gap={gap}
      sx={{
        '& > *': { flexGrow: 1, flexBasis: switchBasis(threshold), minWidth: 0 },
        ...(over ? { [`${over}, ${over} ~ *`]: { flexBasis: '100%' } } : {}),
        ...sx,
      }}
      {...rest}
    />
  );
});
