/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * The masonry in the page: a CSS grid of the same columns until it can
 * measure (no `ResizeObserver`, no width), then each item placed at the top
 * of the shortest column, in the order of the page; one layout per frame
 * for whatever changed, and only what moved written.
 */

import { act, createRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Card } from '../../card/Card';
import { Masonry, masonryFallbackColumns } from '../Masonry';
import type { MasonryLayoutInfo } from '../masonryEngine';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

/** jsdom lays nothing out: the masonry's width, and each item's height from its `data-h`. */
let width = 0;
/** The observers made, with what each watches and its callback. */
let observers: Array<{ callback: ResizeObserverCallback; targets: Set<Element> }> = [];
let frames: FrameRequestCallback[] = [];
const descriptors: Array<[string, PropertyDescriptor | undefined]> = [];

const define = (name: 'clientWidth' | 'offsetHeight', get: (this: HTMLElement) => number) => {
  descriptors.push([name, Object.getOwnPropertyDescriptor(HTMLElement.prototype, name)]);
  Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get });
};

const installLayout = () => {
  define('clientWidth', function () {
    return this.hasAttribute('data-masonry') ? width : 0;
  });
  define('offsetHeight', function () {
    return Number(this.querySelector('[data-h]')?.getAttribute('data-h') ?? 0);
  });
  class FakeResizeObserver {
    private readonly record: { callback: ResizeObserverCallback; targets: Set<Element> };
    constructor(callback: ResizeObserverCallback) {
      this.record = { callback, targets: new Set() };
      observers.push(this.record);
    }
    observe(target: Element) {
      this.record.targets.add(target);
    }
    unobserve(target: Element) {
      this.record.targets.delete(target);
    }
    disconnect() {
      this.record.targets.clear();
    }
  }
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback));
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = [];
  });
};

/** What the observer would say: these elements have these heights now. */
const resized = (entries: Array<[Element, number]>) =>
  observers[0].callback(
    entries.map(([target, height]) => ({ target, contentRect: { height }, borderBoxSize: [{ blockSize: height }] }) as unknown as ResizeObserverEntry),
    {} as ResizeObserver,
  );

const flushFrames = () => {
  const due = frames;
  frames = [];
  act(() => due.forEach(callback => callback(0)));
};

const masonry = () => host.querySelector('[data-masonry]') as HTMLElement;
const items = () => Array.from(host.querySelectorAll<HTMLElement>('[data-masonry-item]'));
const places = () => items().map(item => [item.style.insetInlineStart, item.style.top]);

const cards = (heights: number[]) =>
  heights.map((height, index) => (
    <Card key={index} border data-h={height}>
      <button type="button">Card {index}</button>
    </Card>
  ));

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  width = 0;
  observers = [];
  frames = [];
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  for (const [name, descriptor] of descriptors.splice(0)) {
    if (descriptor) {
      Object.defineProperty(HTMLElement.prototype, name, descriptor);
    } else {
      delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name];
    }
  }
});

describe('the first paint', () => {
  it('is a grid of the same columns, the items in their order, with no ResizeObserver', () => {
    act(() => root.render(<Masonry columns={3}>{cards([50, 80, 30])}</Masonry>));
    expect(items()).toHaveLength(3);
    expect(items().map(item => item.textContent)).toEqual(['Card 0', 'Card 1', 'Card 2']);
    expect(masonry().style.display).toBe('');
    expect(items()[0].style.position).toBe('');
    expect(getComputedStyle(masonry()).display).toBe('grid');
    expect(getComputedStyle(masonry()).gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
  });

  it('is in the HTML a server renders', () => {
    const html = renderToString(<Masonry minColumnWidth={280}>{cards([50, 80])}</Masonry>);
    expect(html.match(/data-masonry-item/g)).toHaveLength(2);
    // React writes a comment between a text and a value.
    const at = (index: number) => html.search(new RegExp(`Card (<!-- -->)?${index}`));
    expect(at(0)).toBeGreaterThan(-1);
    expect(at(0)).toBeLessThan(at(1));
    expect(html).not.toContain('position:absolute');
  });

  it('writes the columns of the grid from the same props', () => {
    expect(masonryFallbackColumns({ columns: 2, gap: 3 })).toBe('repeat(2, minmax(0, 1fr))');
    expect(masonryFallbackColumns({ columns: [1, null, 2, 3], gap: 3 })).toEqual([
      'repeat(1, minmax(0, 1fr))',
      null,
      'repeat(2, minmax(0, 1fr))',
      'repeat(3, minmax(0, 1fr))',
    ]);
    expect(masonryFallbackColumns({ minColumnWidth: 280, gap: 3 })).toBe('repeat(auto-fill, minmax(min(280px, 100%), 1fr))');
    expect(masonryFallbackColumns({ minColumnWidth: 280, maxColumns: 3, gap: 3 })).toBe(
      'repeat(auto-fill, minmax(min(max(280px, calc((100% - 32px) / 3)), 100%), 1fr))',
    );
  });

  it('stays the grid while the masonry has no width (hidden), and packs when it gets one', () => {
    installLayout();
    act(() => root.render(<Masonry columns={2} gap={0}>{cards([50, 80])}</Masonry>));
    expect(masonry().style.display).toBe('');
    expect(items()[0].style.position).toBe('');
    width = 400;
    resized([[masonry(), 0]]);
    expect(frames).toHaveLength(1);
    flushFrames();
    expect(masonry().style.display).toBe('block');
    expect(places()).toEqual([
      ['0px', '0px'],
      ['200px', '0px'],
    ]);
  });
});

describe('the packing', () => {
  beforeEach(installLayout);

  it('places each item at the top of the shortest column, before the paint', () => {
    width = 640; // Three columns of 200 with two gaps of 20.
    act(() => root.render(<Masonry columns={3} gap={20}>{cards([50, 80, 30, 40, 40, 40])}</Masonry>));
    expect(frames).toHaveLength(0);
    expect(masonry().style.display).toBe('block');
    expect(items().every(item => item.style.position === 'absolute' && item.style.width === '200px')).toBe(true);
    expect(places()).toEqual([
      ['0px', '0px'],
      ['220px', '0px'],
      ['440px', '0px'],
      ['440px', '50px'],
      ['0px', '70px'],
      ['220px', '100px'],
    ]);
    // The tallest column: 80 + 20 + 40.
    expect(masonry().style.height).toBe('140px');
  });

  it('keeps the elements in the order of the items: Tab follows what is seen', () => {
    width = 640;
    act(() => root.render(<Masonry columns={3} gap={20}>{cards([50, 80, 30, 40, 40, 40])}</Masonry>));
    const buttons = Array.from(host.querySelectorAll('button')).map(button => button.textContent);
    expect(buttons).toEqual(['Card 0', 'Card 1', 'Card 2', 'Card 3', 'Card 4', 'Card 5']);
    const tops = items().map(item => Number.parseFloat(item.style.top));
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
  });

  it('counts the columns from its width and the minimum column width', () => {
    const laid: MasonryLayoutInfo[] = [];
    width = 900; // 280 × 3 + 16 × 2 = 872 fits; a fourth does not.
    act(() => root.render(<Masonry minColumnWidth={280} onLayout={info => laid.push(info)}>{cards([50, 80, 30, 40])}</Masonry>));
    expect(laid[0].columns).toBe(3);
    expect(laid[0].items).toBe(4);
    expect(laid[0].columnWidth).toBeCloseTo((900 - 32) / 3);
    width = 500;
    resized([[masonry(), 0]]);
    flushFrames();
    expect(laid[laid.length - 1].columns).toBe(1);
    expect(items().every(item => item.style.insetInlineStart === '0px' && item.style.width === '500px')).toBe(true);
  });

  it('takes the columns of the screen for a value per breakpoint', () => {
    const laid: MasonryLayoutInfo[] = [];
    width = 700;
    vi.stubGlobal('innerWidth', 800);
    act(() => root.render(<Masonry columns={[1, null, 2, 3]} onLayout={info => laid.push(info)}>{cards([50, 80, 30])}</Masonry>));
    expect(laid[0].columns).toBe(2);
    vi.stubGlobal('innerWidth', 1300);
    window.dispatchEvent(new Event('resize'));
    flushFrames();
    expect(laid[laid.length - 1].columns).toBe(3);
  });

  it('lays out once in the next frame for many changes, with no read of the page, and writes only what moved', () => {
    width = 420; // Two columns of 200, a gap of 20.
    const laid: MasonryLayoutInfo[] = [];
    act(() => root.render(<Masonry columns={2} gap={20} onLayout={info => laid.push(info)}>{cards([100, 100, 50, 50])}</Masonry>));
    expect(places()[2]).toEqual(['0px', '120px']);
    const count = laid.length;
    const offsetHeight = vi.fn(() => 0);
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: offsetHeight });

    // A picture loads in the first card, then again: two notices, one frame.
    resized([[items()[0], 180]]);
    resized([[items()[0], 300]]);
    expect(frames).toHaveLength(1);
    const writes = vi.spyOn(items()[1].style, 'top', 'set');
    flushFrames();
    expect(laid).toHaveLength(count + 1);
    // The heights came from the observer.
    expect(offsetHeight).not.toHaveBeenCalled();
    // The third now goes under the second (the shorter column), the fourth under it.
    expect(places()).toEqual([
      ['0px', '0px'],
      ['220px', '0px'],
      ['220px', '120px'],
      ['220px', '190px'],
    ]);
    expect(laid[laid.length - 1].moved).toBe(2);
    expect(writes).not.toHaveBeenCalled();
    expect(masonry().style.height).toBe('300px');

    // The same sizes again: nothing to do.
    resized([[items()[0], 300]]);
    expect(frames).toHaveLength(0);
  });

  it('follows the items React adds, removes and reorders', () => {
    width = 420;
    act(() => root.render(<Masonry columns={2} gap={20}>{cards([100, 100])}</Masonry>));
    expect(observers[0].targets.size).toBe(3);
    act(() => root.render(<Masonry columns={2} gap={20}>{cards([100, 100, 50])}</Masonry>));
    expect(observers[0].targets.size).toBe(4);
    expect(places()[2]).toEqual(['0px', '120px']);
    act(() => root.render(<Masonry columns={2} gap={20}>{cards([100])}</Masonry>));
    expect(observers[0].targets.size).toBe(2);
    expect(masonry().style.height).toBe('100px');
  });

  it('gives a full-span item the whole width, under what is before it', () => {
    width = 420;
    act(() =>
      root.render(
        <Masonry columns={2} gap={20}>
          {cards([100, 60])}
          <Masonry.Item span="full">
            <Card data-h={40}>Nothing matches.</Card>
          </Masonry.Item>
        </Masonry>,
      ),
    );
    const last = items()[2];
    expect(last.getAttribute('data-masonry-span')).toBe('full');
    expect(last.style.width).toBe('420px');
    expect([last.style.insetInlineStart, last.style.top]).toEqual(['0px', '120px']);
  });

  it('passes Box props and the ref through, and leaves the page as it found it', () => {
    width = 420;
    const ref = createRef<HTMLElement>();
    act(() => root.render(<Masonry ref={ref} columns={2} mt={3} aria-label="Specs">{cards([100, 100])}</Masonry>));
    expect(ref.current).toBe(masonry());
    expect(masonry().getAttribute('aria-label')).toBe('Specs');
    expect(getComputedStyle(masonry()).marginTop).toBe('16px');
    const watched = observers[0];
    act(() => root.render(<div />));
    expect(watched.targets.size).toBe(0);
  });
});
