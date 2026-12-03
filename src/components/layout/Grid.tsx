/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Grid`: equal columns. Either a number of them (one or one per
 * breakpoint), or as many as fit with each at least `minColumnWidth` wide —
 * which follows the width of what holds the grid, not the screen's, and
 * needs no breakpoint. A column never overflows: its minimum is the lesser
 * of `minColumnWidth` and the whole width, and a fixed column is
 * `minmax(0, 1fr)`, so a long word shrinks its cell and not the page.
 */

import { forwardRef } from 'react';
import { Box, type BoxResponsive } from '../box/Box';
import { cssLength, mapResponsive, type LayoutBoxProps, type LayoutGap, type LayoutLength } from './layoutProps';

export type GridProps = LayoutBoxProps<'gap'> & {
  /** A fixed number of columns, one or one per breakpoint. Wins over `minColumnWidth`. */
  columns?: BoxResponsive<number>;
  /** As many columns as fit, each at least this wide: 240px by default. */
  minColumnWidth?: LayoutLength;
  /** With `minColumnWidth`: `fill` (the default) keeps the empty columns of a short last row, `fit` lets the items share the whole row. */
  auto?: 'fill' | 'fit';
  /** The space between two cells: `3` (16px) by default. `rowGap` and `columnGap` set one of the two. */
  gap?: LayoutGap;
};

/** `grid-template-columns` for as many columns as fit. */
export const gridAutoColumns = (minColumnWidth: LayoutLength, auto: 'fill' | 'fit' = 'fill'): string =>
  `repeat(auto-${auto}, minmax(min(${cssLength(minColumnWidth)}, 100%), 1fr))`;

/** `grid-template-columns` for a number of equal columns. */
export const gridFixedColumns = (columns: number): string => `repeat(${Math.max(1, Math.floor(columns))}, minmax(0, 1fr))`;

export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(
  { columns, minColumnWidth = 240, auto = 'fill', gap = 3, ...rest },
  ref,
) {
  const template =
    columns === undefined || columns === null || columns === false
      ? gridAutoColumns(minColumnWidth, auto)
      : mapResponsive(columns, gridFixedColumns);
  return <Box ref={ref} display="grid" gridTemplateColumns={template} gap={gap} {...rest} />;
});
