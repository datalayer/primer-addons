/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Stack`: children one after the other with one gap between them, down the
 * page or along a line. The direction takes a value per breakpoint, so a
 * stack can be a column on a phone and a row beside it.
 */

import { forwardRef } from 'react';
import { Box, type BoxResponsive, type BoxStyleProps } from '../box/Box';
import { mapResponsive, type LayoutBoxProps, type LayoutGap } from './layoutProps';

export type StackDirection = 'vertical' | 'horizontal';

export type StackProps = LayoutBoxProps<'gap'> & {
  /** Down the page (`vertical`, the default) or along a line; one or one per breakpoint. */
  direction?: BoxResponsive<StackDirection>;
  /** The space between two children: `3` (16px) by default. */
  gap?: LayoutGap;
  /** Across the direction: `align-items`. `stretch` by default. */
  align?: BoxStyleProps['alignItems'];
  /** Along the direction: `justify-content`. */
  justify?: BoxStyleProps['justifyContent'];
  /** Whether a line that is full goes on to the next. */
  wrap?: boolean;
};

export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { direction = 'vertical', gap = 3, align, justify, wrap, ...rest },
  ref,
) {
  return (
    <Box
      ref={ref}
      display="flex"
      flexDirection={mapResponsive(direction, one => (one === 'horizontal' ? 'row' : 'column'))}
      flexWrap={wrap ? 'wrap' : undefined}
      gap={gap}
      alignItems={align}
      justifyContent={justify}
      {...rest}
    />
  );
});
