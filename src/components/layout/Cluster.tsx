/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Cluster`: items of their own width on a line that wraps — tags, buttons,
 * a card's metadata — with the same gap along the line and between lines.
 */

import { forwardRef } from 'react';
import { Box, type BoxStyleProps } from '../box/Box';
import type { LayoutBoxProps, LayoutGap } from './layoutProps';

export type ClusterProps = LayoutBoxProps<'gap'> & {
  /** The space between two items, along a line and between lines: `2` (8px) by default. */
  gap?: LayoutGap;
  /** Across the line: `align-items`. `center` by default. */
  align?: BoxStyleProps['alignItems'];
  /** Along the line: `justify-content`. `flex-start` by default. */
  justify?: BoxStyleProps['justifyContent'];
};

export const Cluster = forwardRef<HTMLElement, ClusterProps>(function Cluster(
  { gap = 2, align = 'center', justify = 'flex-start', ...rest },
  ref,
) {
  return <Box ref={ref} display="flex" flexWrap="wrap" gap={gap} alignItems={align} justifyContent={justify} {...rest} />;
});
