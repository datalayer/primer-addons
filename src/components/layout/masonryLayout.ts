/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The arithmetic of a masonry: how many columns a width takes, how wide
 * each is, and where each item goes. No DOM here, so it is tested as is.
 *
 * ## Placement
 *
 * Items are placed in their order, each at the top of the shortest column —
 * the leftmost of those within {@link MASONRY_TIE} of the shortest, so two
 * columns a fraction of a pixel apart read as level and the item goes to the
 * left one. The shortest column only ever grows, so an item is never above
 * the one before it: reading the items by their order is reading down the
 * page, left to right where they are level — which is also the order of the
 * elements, and so of the Tab key.
 *
 * A full-span item (a heading, an empty state) starts under the longest
 * column and takes the whole width; every column goes on under it.
 */

import { BOX_BREAKPOINTS, BOX_SPACE } from '../box/boxTokens';

/** Columns closer than this in height (in pixels) are level: the leftmost takes the item. */
export const MASONRY_TIE = 1;

/** A value, or one per breakpoint (Primer's: 544, 768, 1012, 1280px), `null` to keep the one before. */
export type MasonryResponsive<T> = T | ReadonlyArray<T | null | undefined>;

const BREAKPOINTS: readonly number[] = BOX_BREAKPOINTS.map(value => Number.parseFloat(value));

/** The value for a screen this wide: the last one given at or under it. */
export function resolveMasonryResponsive<T>(value: MasonryResponsive<T> | undefined, viewportWidth: number): T | undefined {
  if (!Array.isArray(value)) {
    return value as T | undefined;
  }
  let resolved: T | undefined;
  for (let index = 0; index < value.length && index <= BREAKPOINTS.length; index++) {
    if (index > 0 && viewportWidth < BREAKPOINTS[index - 1]) {
      break;
    }
    const one = value[index] as T | null | undefined;
    if (one !== null && one !== undefined) {
      resolved = one;
    }
  }
  return resolved;
}

/** A gap in pixels: an index of Primer's space scale (`3` is 16), pixels past its end. */
export function masonryGapPx(gap: number): number {
  if (!Number.isFinite(gap) || gap <= 0) {
    return 0;
  }
  return Number.isInteger(gap) && gap < BOX_SPACE.length ? Number.parseFloat(BOX_SPACE[gap]) : gap;
}

export interface MasonryColumnsOptions {
  /** The width the columns share, in pixels. */
  width: number;
  /** The space between two columns, in pixels. */
  gap: number;
  /** A fixed number of columns; wins over `minColumnWidth`. */
  columns?: number;
  /** As many columns as fit, each at least this wide (pixels). */
  minColumnWidth?: number;
  /** With `minColumnWidth`: never more columns than this. */
  maxColumns?: number;
}

/** How many columns: the fixed number, or as many of `minColumnWidth` as the width takes; one at least. */
export function masonryColumnCount({ width, gap, columns, minColumnWidth = 260, maxColumns }: MasonryColumnsOptions): number {
  if (columns !== undefined && Number.isFinite(columns)) {
    return Math.max(1, Math.floor(columns));
  }
  if (!(width > 0)) {
    return 1;
  }
  const min = Math.max(1, minColumnWidth);
  let count = Math.max(1, Math.floor((width + gap) / (min + gap)));
  if (maxColumns !== undefined && Number.isFinite(maxColumns)) {
    count = Math.min(count, Math.max(1, Math.floor(maxColumns)));
  }
  return count;
}

/** The width of one of `count` columns sharing `width` with `gap` between them. */
export function masonryColumnWidth(width: number, count: number, gap: number): number {
  return Math.max(0, (width - gap * (count - 1)) / count);
}

export interface MasonryPlacementOptions {
  columns: number;
  columnWidth: number;
  /** The space between two columns, and between two items of a column unless `rowGap` says otherwise. */
  gap: number;
  rowGap?: number;
  /** Whether the item at an index takes the whole width. */
  isFullSpan?: (index: number) => boolean;
}

export interface MasonryPlacement {
  /** Each item's distance from the start edge. */
  left: number[];
  /** Each item's distance from the top. */
  top: number[];
  /** Each item's column, `-1` for a full-span one. */
  column: number[];
  /** The height of the whole, without a gap after the last items. */
  height: number;
}

/** Where each item goes, given its height: see the module's note. One pass, O(items × columns). */
export function masonryPlacement(heights: ArrayLike<number>, options: MasonryPlacementOptions): MasonryPlacement {
  const columns = Math.max(1, Math.floor(options.columns));
  const { columnWidth, gap, isFullSpan } = options;
  const rowGap = options.rowGap ?? gap;
  const count = heights.length;
  const left = new Array<number>(count);
  const top = new Array<number>(count);
  const column = new Array<number>(count);
  // The next free top of each column.
  const free = new Float64Array(columns);
  let height = 0;

  for (let index = 0; index < count; index++) {
    const itemHeight = heights[index] > 0 ? heights[index] : 0;
    if (isFullSpan?.(index)) {
      let longest = 0;
      for (let c = 0; c < columns; c++) {
        if (free[c] > longest) longest = free[c];
      }
      left[index] = 0;
      top[index] = longest;
      column[index] = -1;
      free.fill(longest + itemHeight + rowGap);
      height = longest + itemHeight;
      continue;
    }
    let shortest = free[0];
    for (let c = 1; c < columns; c++) {
      if (free[c] < shortest) shortest = free[c];
    }
    let target = 0;
    while (free[target] > shortest + MASONRY_TIE) target++;
    left[index] = target * (columnWidth + gap);
    top[index] = free[target];
    column[index] = target;
    const bottom = free[target] + itemHeight;
    free[target] = bottom + rowGap;
    if (bottom > height) height = bottom;
  }
  return { left, top, column, height };
}
