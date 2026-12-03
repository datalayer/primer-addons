/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * What lays a masonry out in the page: it reads the widths and heights,
 * asks {@link masonryPlacement} where each item goes and writes that on the
 * items. React renders the items and never their place — no state, no
 * re-render per layout.
 *
 * ## How it stays fast
 *
 * - **One observer.** A single `ResizeObserver` watches the masonry (its
 *   width) and every item (its height): a picture that loads late, a font
 *   that arrives, a card that opens. It hands over the new sizes, so a
 *   change of height costs no read of the page at all.
 * - **One layout per frame.** Whatever changed, and however many items, the
 *   observer and the window's `resize` ask for one `requestAnimationFrame`;
 *   the layout runs once in it. (Not in the observer's own callback: writing
 *   the masonry's height there is a size change of an observed element, the
 *   "ResizeObserver loop" error.)
 * - **Reads, then writes — never mixed.** When the column width changes:
 *   write every item's width, read every height (the one reflow), write the
 *   places. When only heights changed: no read, the places only.
 * - **Only what moved is written.** Each item's last width and place are
 *   kept; an item that stays where it was is not touched.
 * - **O(items × columns)** arithmetic on plain numbers.
 *
 * The first layout, and the one after React changed the items, is done by
 * {@link MasonryEngine.sync} in a layout effect: before the browser paints,
 * so no item is ever seen out of place.
 *
 * Sizes are read as `clientWidth` and `offsetHeight`, which an ancestor's
 * transform (a dialog scaling in) does not distort.
 */

import {
  masonryColumnCount,
  masonryColumnWidth,
  masonryGapPx,
  masonryPlacement,
  resolveMasonryResponsive,
  type MasonryResponsive,
} from './masonryLayout';

/** What a layout is made from; read at each layout, so always the latest props. */
export interface MasonryEngineOptions {
  columns?: MasonryResponsive<number>;
  minColumnWidth?: number;
  maxColumns?: number;
  /** An index of Primer's space scale, or pixels. */
  gap: number;
  onLayout?: (layout: MasonryLayoutInfo) => void;
}

/** What a layout came to. */
export interface MasonryLayoutInfo {
  /** How many columns. */
  columns: number;
  /** The width of one, in pixels. */
  columnWidth: number;
  /** The height of the whole, in pixels. */
  height: number;
  /** How many items. */
  items: number;
  /** How many items were moved or resized by this layout. */
  moved: number;
  /** The time the layout took, reads and writes included, in milliseconds. */
  duration: number;
}

interface ItemRecord {
  width: number;
  height: number;
  left: number;
  top: number;
}

/** The attribute of a masonry's items. */
export const MASONRY_ITEM_ATTRIBUTE = 'data-masonry-item';
/** The attribute of an item that takes the whole width: `full`. */
export const MASONRY_SPAN_ATTRIBUTE = 'data-masonry-span';

const px = (value: number): string => `${Math.round(value * 100) / 100}px`;
const differs = (a: number, b: number): boolean => Math.abs(a - b) > 0.01;

export class MasonryEngine {
  private records = new WeakMap<Element, ItemRecord>();
  private observed = new Set<Element>();
  private observer: ResizeObserver;
  private frame = 0;
  private active = false;
  private width = -1;
  private height = -1;

  constructor(
    private readonly root: HTMLElement,
    private readonly options: () => MasonryEngineOptions,
  ) {
    this.observer = new ResizeObserver(entries => this.observe(entries));
    this.observer.observe(root);
    root.ownerDocument.defaultView?.addEventListener('resize', this.schedule, { passive: true });
  }

  /** The items, in the order of the page. */
  private items(): HTMLElement[] {
    const items: HTMLElement[] = [];
    for (let child = this.root.firstElementChild; child; child = child.nextElementSibling) {
      if (child.hasAttribute(MASONRY_ITEM_ATTRIBUTE)) {
        items.push(child as HTMLElement);
      }
    }
    return items;
  }

  /** The observer's sizes: kept, and a layout asked for if any is new. */
  private observe(entries: ResizeObserverEntry[]): void {
    let dirty = false;
    for (const entry of entries) {
      if (entry.target === this.root) {
        // Its height is ours; only a new width matters.
        dirty ||= this.root.clientWidth !== this.width;
        continue;
      }
      const record = this.records.get(entry.target);
      const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
      // `offsetHeight` (what `sync` reads) is this, rounded: half a pixel apart is the same height.
      if (!record || Math.abs(record.height - height) > 0.5) {
        if (record) record.height = height;
        dirty = true;
      }
    }
    if (dirty) {
      this.schedule();
    }
  }

  /** One layout in the next frame, however many times it is asked. */
  private schedule = (): void => {
    if (!this.frame) {
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.layout(this.items(), false);
      });
    }
  };

  /** After React rendered: watch the items that are there now, and lay out at once (before the paint). */
  sync(): void {
    const items = this.items();
    const present = new Set<Element>(items);
    for (const item of this.observed) {
      if (!present.has(item)) {
        this.observer.unobserve(item);
        this.observed.delete(item);
      }
    }
    for (const item of items) {
      if (!this.observed.has(item)) {
        this.observer.observe(item);
        this.observed.add(item);
      }
    }
    this.layout(items, true);
  }

  private layout(items: HTMLElement[], measure: boolean): void {
    const start = performance.now();
    const root = this.root;
    const width = root.clientWidth;
    // Not in the page, hidden, or nothing to place: the grid of the first paint stands.
    if (!(width > 0) || items.length === 0) {
      this.release(items);
      return;
    }
    const options = this.options();
    const viewport = root.ownerDocument.defaultView?.innerWidth ?? width;
    const gap = masonryGapPx(options.gap);
    const columns = masonryColumnCount({
      width,
      gap,
      columns: resolveMasonryResponsive(options.columns, viewport),
      minColumnWidth: options.minColumnWidth,
      maxColumns: options.maxColumns,
    });
    const columnWidth = masonryColumnWidth(width, columns, gap);
    const full = items.map(item => item.getAttribute(MASONRY_SPAN_ATTRIBUTE) === 'full');

    // Writes: the widths.
    if (!this.active) {
      root.style.display = 'block';
      this.active = true;
    }
    const records: ItemRecord[] = new Array(items.length);
    let moved = 0;
    for (let index = 0; index < items.length; index++) {
      const item = items[index];
      let record = this.records.get(item);
      if (!record) {
        record = { width: -1, height: -1, left: -1, top: -1 };
        this.records.set(item, record);
        item.style.position = 'absolute';
        measure = true;
      }
      const itemWidth = full[index] ? width : columnWidth;
      if (differs(record.width, itemWidth)) {
        item.style.width = px(itemWidth);
        record.width = itemWidth;
        measure = true;
        moved++;
      }
      records[index] = record;
    }
    this.width = width;

    // Reads: the heights, all at once (one reflow), and only if a width or the items changed.
    if (measure) {
      for (let index = 0; index < items.length; index++) {
        records[index].height = items[index].offsetHeight;
      }
    }
    const heights = new Float64Array(items.length);
    for (let index = 0; index < items.length; index++) {
      heights[index] = records[index].height;
    }

    const placement = masonryPlacement(heights, { columns, columnWidth, gap, isFullSpan: index => full[index] });

    // Writes: the places that changed.
    for (let index = 0; index < items.length; index++) {
      const record = records[index];
      const left = placement.left[index];
      const top = placement.top[index];
      const leftMoved = differs(record.left, left);
      const topMoved = differs(record.top, top);
      if (leftMoved) {
        // The start edge: the right one in a right-to-left page.
        items[index].style.insetInlineStart = px(left);
        record.left = left;
      }
      if (topMoved) {
        items[index].style.top = px(top);
        record.top = top;
      }
      if (leftMoved || topMoved) moved++;
    }
    if (differs(this.height, placement.height)) {
      root.style.height = px(placement.height);
      this.height = placement.height;
    }
    if (moved > 0) {
      options.onLayout?.({
        columns,
        columnWidth,
        height: placement.height,
        items: items.length,
        moved,
        duration: performance.now() - start,
      });
    }
  }

  /** Back to the grid of the first paint: every style this engine wrote is taken off. */
  private release(items: HTMLElement[]): void {
    if (!this.active) {
      return;
    }
    this.active = false;
    this.width = -1;
    this.height = -1;
    this.root.style.display = '';
    this.root.style.height = '';
    for (const one of items) {
      one.style.position = '';
      one.style.width = '';
      one.style.top = '';
      one.style.insetInlineStart = '';
    }
    this.records = new WeakMap();
  }

  /** Stop watching, and leave the page as the first paint had it. */
  destroy(): void {
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    this.observer.disconnect();
    this.observed.clear();
    this.root.ownerDocument.defaultView?.removeEventListener('resize', this.schedule);
    this.release(this.items());
  }
}
