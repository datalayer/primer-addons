/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Masonry`: columns of items of unequal heights, packed — each item at the
 * top of the shortest column, so no row waits for its tallest card.
 *
 * ```tsx
 * <Masonry minColumnWidth={280} gap={3}>
 *   {specs.map(spec => <Card key={spec.id} border>…</Card>)}
 * </Masonry>
 * ```
 *
 * - **Columns** — as many as fit with each at least `minColumnWidth` wide
 *   (the width of what holds the masonry, not the screen's; `maxColumns`
 *   caps them), or `columns`: a number, or one per breakpoint.
 * - **Order** — items go in their order, each to the shortest column (the
 *   leftmost of those that are level). An item is never above the one
 *   before it, so the order reads down the page and left to right; the
 *   elements stay in that order, so Tab and a screen reader follow what is
 *   seen. (CSS columns would read down the first column, then the second.)
 * - **Any item** — a child is an item: a `Card`, anything. It gets the
 *   column's width and keeps its own height. `Masonry.Item span="full"`
 *   takes the whole width (a heading between groups, an empty state).
 * - **First paint** — before anything is measured (the server's HTML, a
 *   browser with no `ResizeObserver`, a masonry that is hidden) the items
 *   are a CSS grid of the same columns, each at its own height: the same
 *   items in the same order, rows not yet packed. In a browser the packing
 *   is done before the first paint.
 * - **Later changes** — a picture that loads, a card that opens, a new
 *   width: one `ResizeObserver` sees them and one layout per frame moves
 *   only the items that move; see `masonryEngine.ts` for how.
 *
 * Every other prop is `Box`'s. The masonry is what its items are placed in:
 * pad a parent rather than the masonry itself, and leave `display`,
 * `position` and `height` to it.
 */

import { Children, forwardRef, isValidElement, useCallback, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Box } from '../box/Box';
import type { LayoutBoxProps } from './layoutProps';
import { MASONRY_ITEM_ATTRIBUTE, MASONRY_SPAN_ATTRIBUTE, MasonryEngine, type MasonryEngineOptions, type MasonryLayoutInfo } from './masonryEngine';
import { masonryGapPx, type MasonryResponsive } from './masonryLayout';

export type MasonryProps = LayoutBoxProps<'gap' | 'display' | 'position' | 'height'> & {
  /** A fixed number of columns, one or one per breakpoint (`[1, null, 2, 3]`). Wins over `minColumnWidth`. */
  columns?: MasonryResponsive<number>;
  /** As many columns as fit, each at least this wide, in pixels: 260 by default. */
  minColumnWidth?: number;
  /** With `minColumnWidth`: never more columns than this. */
  maxColumns?: number;
  /** The space between two items, across and down: an index of Primer's space scale (`3`, 16px, by default) or pixels. */
  gap?: number;
  /** Called after a layout that moved something, with what it came to and the time it took. */
  onLayout?: (layout: MasonryLayoutInfo) => void;
};

export interface MasonryItemProps {
  /** `full`: the item takes the whole width, under everything before it. */
  span?: 'full';
  children?: ReactNode;
}

/** An item with something to say about its place; any other child is an item as it is. */
function MasonryItem({ children }: MasonryItemProps) {
  return <>{children}</>;
}
MasonryItem.displayName = 'Masonry.Item';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The grid of the first paint: the same columns, from CSS alone. */
export function masonryFallbackColumns(
  options: Pick<MasonryEngineOptions, 'columns' | 'minColumnWidth' | 'maxColumns' | 'gap'>,
): string | Array<string | null> {
  const fixed = (count: number) => `repeat(${Math.max(1, Math.floor(count))}, minmax(0, 1fr))`;
  const { columns, minColumnWidth = 260, maxColumns } = options;
  if (Array.isArray(columns)) {
    return (columns as ReadonlyArray<number | null | undefined>).map(count => (count === null || count === undefined ? null : fixed(count)));
  }
  if (typeof columns === 'number') {
    return fixed(columns);
  }
  const min =
    maxColumns && maxColumns > 0
      ? // No narrower than the share of the most columns allowed: never one more than that.
        `max(${minColumnWidth}px, calc((100% - ${(Math.floor(maxColumns) - 1) * masonryGapPx(options.gap)}px) / ${Math.floor(maxColumns)}))`
      : `${minColumnWidth}px`;
  return `repeat(auto-fill, minmax(min(${min}, 100%), 1fr))`;
}

const ITEM_SELECTOR = `& > [${MASONRY_ITEM_ATTRIBUTE}]`;

const MasonryRoot = forwardRef<HTMLElement, MasonryProps>(function Masonry(
  { columns, minColumnWidth = 260, maxColumns, gap = 3, onLayout, children, sx, ...rest },
  ref,
) {
  const node = useRef<HTMLElement | null>(null);
  const setNode = useCallback(
    (value: HTMLElement | null) => {
      node.current = value;
      if (typeof ref === 'function') {
        ref(value);
      } else if (ref) {
        ref.current = value;
      }
    },
    [ref],
  );

  // The engine reads the latest props at each layout.
  const options = useRef<MasonryEngineOptions>({ columns, minColumnWidth, maxColumns, gap, onLayout });
  options.current = { columns, minColumnWidth, maxColumns, gap, onLayout };

  const engine = useRef<MasonryEngine | null>(null);
  useIsomorphicLayoutEffect(() => {
    if (!node.current || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const created = new MasonryEngine(node.current, () => options.current);
    engine.current = created;
    return () => {
      created.destroy();
      engine.current = null;
    };
  }, []);
  // After every render: the items or the props may have changed. Before the paint.
  useIsomorphicLayoutEffect(() => {
    engine.current?.sync();
  });

  return (
    <Box
      ref={setNode}
      data-masonry=""
      {...rest}
      position="relative"
      display="grid"
      alignItems="start"
      gap={gap}
      gridTemplateColumns={masonryFallbackColumns({ columns, minColumnWidth, maxColumns, gap })}
      sx={{
        // An item is a one-cell grid: whatever the child is (a link, a button), it takes the column's width.
        [ITEM_SELECTOR]: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', minWidth: 0, boxSizing: 'border-box' },
        [`& > [${MASONRY_SPAN_ATTRIBUTE}="full"]`]: { gridColumn: '1 / -1' },
        ...sx,
      }}
    >
      {Children.toArray(children).map((child, index) => {
        const item = isValidElement<MasonryItemProps>(child) && child.type === MasonryItem ? child : undefined;
        const key = isValidElement(child) && child.key !== null ? child.key : index;
        return (
          <div key={key} {...{ [MASONRY_ITEM_ATTRIBUTE]: '' }} {...(item?.props.span === 'full' ? { [MASONRY_SPAN_ATTRIBUTE]: 'full' } : {})}>
            {item ? item.props.children : child}
          </div>
        );
      })}
    </Box>
  );
});

/** Columns of items of unequal heights, packed; see above. */
export const Masonry = Object.assign(MasonryRoot, { Item: MasonryItem });
