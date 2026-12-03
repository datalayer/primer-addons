/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The masonry's arithmetic: how many columns a width takes, how wide each
 * is, and where each item goes — the shortest column, the leftmost of those
 * that are level, never above the item before.
 */

import { describe, expect, it } from 'vitest';
import {
  MASONRY_TIE,
  masonryColumnCount,
  masonryColumnWidth,
  masonryGapPx,
  masonryPlacement,
  resolveMasonryResponsive,
} from '../masonryLayout';

describe('masonryColumnCount', () => {
  it('fits as many columns of the minimum width as the width takes, gaps counted', () => {
    // Three columns of 260 need 260 × 3 + 16 × 2 = 812.
    expect(masonryColumnCount({ width: 811, gap: 16, minColumnWidth: 260 })).toBe(2);
    expect(masonryColumnCount({ width: 812, gap: 16, minColumnWidth: 260 })).toBe(3);
    expect(masonryColumnCount({ width: 1200, gap: 16, minColumnWidth: 260 })).toBe(4);
  });

  it('is one column at least: a width under the minimum, no width at all', () => {
    expect(masonryColumnCount({ width: 200, gap: 16, minColumnWidth: 260 })).toBe(1);
    expect(masonryColumnCount({ width: 0, gap: 16, minColumnWidth: 260 })).toBe(1);
    expect(masonryColumnCount({ width: Number.NaN, gap: 16 })).toBe(1);
  });

  it('never goes over maxColumns', () => {
    expect(masonryColumnCount({ width: 4000, gap: 16, minColumnWidth: 260, maxColumns: 3 })).toBe(3);
    expect(masonryColumnCount({ width: 600, gap: 16, minColumnWidth: 260, maxColumns: 3 })).toBe(2);
  });

  it('takes a fixed number of columns over the minimum width', () => {
    expect(masonryColumnCount({ width: 300, gap: 16, columns: 4, minColumnWidth: 260 })).toBe(4);
    expect(masonryColumnCount({ width: 300, gap: 16, columns: 0 })).toBe(1);
    expect(masonryColumnCount({ width: 300, gap: 16, columns: 2.9 })).toBe(2);
  });
});

describe('masonryColumnWidth', () => {
  it('shares the width less the gaps', () => {
    expect(masonryColumnWidth(1000, 1, 16)).toBe(1000);
    expect(masonryColumnWidth(1000, 3, 20)).toBe(320);
    expect(masonryColumnWidth(10, 3, 20)).toBe(0);
  });

  it('gives columns at least the minimum width for the count it was given', () => {
    for (let width = 100; width < 2400; width += 37) {
      const count = masonryColumnCount({ width, gap: 16, minColumnWidth: 260 });
      if (count > 1) {
        expect(masonryColumnWidth(width, count, 16)).toBeGreaterThanOrEqual(260);
      }
      // One more would not fit.
      expect(masonryColumnWidth(width, count + 1, 16)).toBeLessThan(260);
    }
  });
});

describe('masonryGapPx', () => {
  it("reads an index of Primer's space scale, pixels past its end", () => {
    expect(masonryGapPx(0)).toBe(0);
    expect(masonryGapPx(2)).toBe(8);
    expect(masonryGapPx(3)).toBe(16);
    expect(masonryGapPx(20)).toBe(20);
    expect(masonryGapPx(10.5)).toBe(10.5);
    expect(masonryGapPx(-4)).toBe(0);
  });
});

describe('resolveMasonryResponsive', () => {
  it('gives the last value at or under the screen, skipping the gaps', () => {
    const columns = [1, null, 2, 3];
    expect(resolveMasonryResponsive(columns, 320)).toBe(1);
    expect(resolveMasonryResponsive(columns, 600)).toBe(1);
    expect(resolveMasonryResponsive(columns, 768)).toBe(2);
    expect(resolveMasonryResponsive(columns, 1011)).toBe(2);
    expect(resolveMasonryResponsive(columns, 1012)).toBe(3);
    expect(resolveMasonryResponsive(columns, 2000)).toBe(3);
  });

  it('gives a single value as it is, and nothing for none', () => {
    expect(resolveMasonryResponsive(4, 100)).toBe(4);
    expect(resolveMasonryResponsive(undefined, 100)).toBeUndefined();
    expect(resolveMasonryResponsive([null, 2], 100)).toBeUndefined();
  });
});

describe('masonryPlacement', () => {
  const place = (heights: number[], columns = 3, isFullSpan?: (index: number) => boolean) =>
    masonryPlacement(heights, { columns, columnWidth: 100, gap: 10, isFullSpan });

  it('fills the first row left to right', () => {
    const placement = place([50, 80, 30]);
    expect(placement.column).toEqual([0, 1, 2]);
    expect(placement.left).toEqual([0, 110, 220]);
    expect(placement.top).toEqual([0, 0, 0]);
    expect(placement.height).toBe(80);
  });

  it('puts each next item at the top of the shortest column', () => {
    //            col0: 50      col1: 80     col2: 30
    const placement = place([50, 80, 30, 40, 40, 40]);
    // 4th under the 30 (col2, top 40), 5th under the 50 (col0, top 60), 6th under the 80? no: col2 is at 90, col1 at 90: level, the left one.
    expect(placement.column).toEqual([0, 1, 2, 2, 0, 1]);
    expect(placement.top).toEqual([0, 0, 0, 40, 60, 90]);
    expect(placement.left[5]).toBe(110);
    expect(placement.height).toBe(130);
  });

  it('takes the leftmost of columns that are level, within the tie', () => {
    // col0 ends a fraction lower than col1: still the left one.
    const placement = masonryPlacement([100.4, 100, 20], { columns: 2, columnWidth: 100, gap: 0 });
    expect(placement.column[2]).toBe(0);
    // Past the tie, the shorter one.
    const apart = masonryPlacement([100 + MASONRY_TIE + 0.5, 100, 20], { columns: 2, columnWidth: 100, gap: 0 });
    expect(apart.column[2]).toBe(1);
  });

  it('never places an item above the one before it: the order reads down the page', () => {
    let seed = 7;
    const random = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (const columns of [1, 2, 3, 5, 8]) {
      const heights = Array.from({ length: 400 }, () => 40 + Math.round(random() * 400 * 100) / 100);
      const placement = masonryPlacement(heights, { columns, columnWidth: 200, gap: 16 });
      for (let index = 1; index < heights.length; index++) {
        expect(placement.top[index]).toBeGreaterThanOrEqual(placement.top[index - 1] - MASONRY_TIE);
      }
    }
  });

  it('overlaps nothing, keeps the gap in a column, and reports the tallest column', () => {
    const heights = [120, 60, 200, 90, 45, 130, 75, 310, 20, 64, 88, 150];
    const placement = place(heights, 4);
    const byColumn = new Map<number, number[]>();
    placement.column.forEach((column, index) => byColumn.set(column, [...(byColumn.get(column) ?? []), index]));
    let tallest = 0;
    for (const [column, indexes] of byColumn) {
      let bottom = -10;
      for (const index of indexes) {
        expect(placement.left[index]).toBe(column * 110);
        // Exactly the gap under the one above it in the column.
        expect(placement.top[index]).toBe(bottom + 10);
        bottom = placement.top[index] + heights[index];
      }
      tallest = Math.max(tallest, bottom);
    }
    expect(placement.height).toBe(tallest);
  });

  it('keeps the columns balanced: none is taller than the shortest by more than the tallest item', () => {
    const heights = Array.from({ length: 300 }, (_, index) => 60 + ((index * 73) % 240));
    const placement = masonryPlacement(heights, { columns: 4, columnWidth: 200, gap: 16 });
    const bottoms = [0, 0, 0, 0];
    placement.column.forEach((column, index) => {
      bottoms[column] = Math.max(bottoms[column], placement.top[index] + heights[index]);
    });
    expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeLessThanOrEqual(300 + 16);
  });

  it('is a plain stack with one column', () => {
    const placement = place([10, 20, 30], 1);
    expect(placement.left).toEqual([0, 0, 0]);
    expect(placement.top).toEqual([0, 20, 50]);
    expect(placement.height).toBe(80);
  });

  it('gives a full-span item the whole width under the longest column, and goes on under it', () => {
    const placement = place([50, 80, 30, 25, 40], 3, index => index === 3);
    expect(placement.column[3]).toBe(-1);
    expect(placement.left[3]).toBe(0);
    // Under the 80, with the gap.
    expect(placement.top[3]).toBe(90);
    // The next starts a level row under it, at the left.
    expect(placement.column[4]).toBe(0);
    expect(placement.top[4]).toBe(125);
    expect(placement.height).toBe(165);
  });

  it('takes a separate gap between the rows', () => {
    const placement = masonryPlacement([50, 50, 50], { columns: 2, columnWidth: 100, gap: 10, rowGap: 30 });
    expect(placement.left[1]).toBe(110);
    expect(placement.top[2]).toBe(80);
  });

  it('is empty for no item, and counts an unmeasured height as none', () => {
    expect(place([])).toEqual({ left: [], top: [], column: [], height: 0 });
    expect(place([Number.NaN, -5, 10]).height).toBe(10);
  });

  it('places thousands of items in a few milliseconds', () => {
    const heights = Float64Array.from({ length: 5000 }, (_, index) => 80 + ((index * 131) % 320));
    const start = performance.now();
    const placement = masonryPlacement(heights, { columns: 6, columnWidth: 240, gap: 16 });
    const duration = performance.now() - start;
    expect(placement.top).toHaveLength(5000);
    // A frame is 16ms; this is well under one on any machine.
    expect(duration).toBeLessThan(16);
  });
});
