/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * The discreet scrollbar: `::-webkit-scrollbar` for Chromium and Safari
 * (with the standard properties set back to `auto`, which would disable
 * it), `scrollbar-width: thin` and `scrollbar-color` for Firefox, the
 * theme's colours; as an `sx` fragment, a stylesheet, a `<style>` element,
 * and a scrolling `Box`.
 */

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { boxClassOf } from '../../box/Box';
import { SCROLLBAR_CLASS, ScrollArea, ScrollbarStyles, scrollbarCss, scrollbarSx, withScrollbarSx } from '..';

beforeAll(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | null = null;
let host: HTMLElement | null = null;

const render = (node: React.ReactNode) => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(node));
  return host;
};

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe('scrollbarCss', () => {
  const css = scrollbarCss('.x');

  it('draws a narrow, rounded thumb on a clear track in Chromium and Safari', () => {
    expect(css).toContain('.x::-webkit-scrollbar{width:8px;height:8px;background:transparent}');
    expect(css).toContain('.x::-webkit-scrollbar-track{background:var(--dla-scrollbar-track, transparent)}');
    expect(css).toMatch(/\.x::-webkit-scrollbar-thumb\{[^}]*border-radius:999px/);
    expect(css).toMatch(/\.x::-webkit-scrollbar-thumb:hover\{background-color:var\(--dla-scrollbar-thumb-hover, var\(--fgColor-muted/);
    expect(css).toContain('.x::-webkit-scrollbar-corner{');
  });

  it('sets the standard properties back to auto where ::-webkit-scrollbar is drawn', () => {
    expect(css).toContain('@supports selector(::-webkit-scrollbar){.x{scrollbar-width:auto;scrollbar-color:auto}}');
  });

  it('is thin and coloured in Firefox', () => {
    expect(css).toContain(
      '@supports not selector(::-webkit-scrollbar){.x{scrollbar-width:thin;scrollbar-color:var(--dla-scrollbar-thumb, var(--borderColor-default',
    );
  });

  it('takes the theme\'s colours', () => {
    expect(css).toContain('var(--borderColor-default');
    expect(css).toContain('var(--fgColor-muted');
  });

  it('is for the class by default, every part of a selector list otherwise', () => {
    expect(scrollbarCss()).toContain(`.${SCROLLBAR_CLASS}::-webkit-scrollbar{`);
    const list = scrollbarCss('.a, :is(.b, .c) pre');
    expect(list).toContain('.a::-webkit-scrollbar,:is(.b, .c) pre::-webkit-scrollbar{');
  });

  it('splits no comma in quotes, escaped or in a comment, and drops comments', () => {
    expect(scrollbarCss('[data-label="("], .b')).toContain('[data-label="("]::-webkit-scrollbar,.b::-webkit-scrollbar{');
    expect(scrollbarCss("[title='a, b'] pre")).toContain("[title='a, b'] pre::-webkit-scrollbar{");
    expect(scrollbarCss('.a\\,b, .c')).toContain('.a\\,b::-webkit-scrollbar,.c::-webkit-scrollbar{');
    expect(scrollbarCss('.a /* x, y */, .b')).toContain('.a::-webkit-scrollbar,.b::-webkit-scrollbar{');
    expect(scrollbarCss('.a/**/.b')).toContain('.a.b::-webkit-scrollbar{');
  });

  it('keeps a hex escape a comment ended apart from what follows', () => {
    expect(scrollbarCss('.a\\31/**/ .b')).toContain('.a\\31  .b::-webkit-scrollbar{');
    expect(scrollbarCss('.a\\\\31/**/.b')).toContain('.a\\\\31.b::-webkit-scrollbar{');
  });
});

describe('scrollbarSx', () => {
  it('is the same scrollbar as a Box class', () => {
    const box = boxClassOf({}, scrollbarSx)!;
    const css = box.rules.join('\n').split(box.className).join('X');
    expect(css).toContain('.X::-webkit-scrollbar{width:8px;height:8px;background:transparent}');
    expect(css).toContain('@supports selector(::-webkit-scrollbar){.X{scrollbar-width:auto;scrollbar-color:auto}}');
    expect(css).toMatch(/@supports not selector\(::-webkit-scrollbar\)\{\.X\{scrollbar-width:thin;scrollbar-color:var\(--dla-scrollbar-thumb/);
    expect(css).toMatch(/\.X::-webkit-scrollbar-thumb\{background-color:[^}]*;border:2px solid transparent;background-clip:padding-box;border-radius:999px\}/);
    expect(css).toMatch(/\.X::-webkit-scrollbar-thumb:hover\{background-color:var\(--dla-scrollbar-thumb-hover/);
  });

  it('sets no overflow', () => {
    expect(JSON.stringify(scrollbarSx)).not.toMatch(/overflow/i);
  });

  it('withScrollbarSx puts an element\'s own scrollbar width and colour in both branches', () => {
    const box = boxClassOf({}, withScrollbarSx({ scrollbarWidth: 'none', scrollbarColor: 'red blue' }))!;
    const css = box.rules.join('\n').split(box.className).join('X');
    expect(css).toContain('@supports selector(::-webkit-scrollbar){.X{scrollbar-width:none;scrollbar-color:red blue}}');
    expect(css).toContain('@supports not selector(::-webkit-scrollbar){.X{scrollbar-width:none;scrollbar-color:red blue}}');
  });

  it('withScrollbarSx keeps the element\'s own @supports blocks of the same conditions', () => {
    const box = boxClassOf(
      {},
      withScrollbarSx({ '@supports not selector(::-webkit-scrollbar)': { scrollbarWidth: 'none', color: 'red' } }),
    )!;
    const css = box.rules.join('\n').split(box.className).join('X');
    expect(css).toMatch(/@supports not selector\(::-webkit-scrollbar\)\{\.X\{scrollbar-width:none;scrollbar-color:var\(--dla-scrollbar-thumb[^}]*;color:red\}\}/);
  });

  it('withScrollbarSx keeps a branch\'s default where the element\'s value is unset', () => {
    const box = boxClassOf({}, withScrollbarSx({ scrollbarWidth: [null, 'none'], scrollbarColor: null }))!;
    const css = box.rules.join('\n').split(box.className).join('X');
    expect(css).toContain('@supports selector(::-webkit-scrollbar){.X{scrollbar-width:auto;scrollbar-color:auto}}');
    expect(css).toMatch(/@supports not selector\(::-webkit-scrollbar\)\{\.X\{scrollbar-width:thin;scrollbar-color:var/);
    expect(css).toMatch(/scrollbar-width:none/);
  });
});

describe('ScrollbarStyles', () => {
  it('styles the class by default', () => {
    const style = render(<ScrollbarStyles />).querySelector('style')!;
    expect(style.getAttribute('data-primer-addons-scrollbar')).toBe(`.${SCROLLBAR_CLASS}`);
    expect(style.textContent).toBe(scrollbarCss());
  });

  it('styles every element with global', () => {
    const style = render(<ScrollbarStyles global />).querySelector('style')!;
    expect(style.textContent).toBe(scrollbarCss('*'));
  });

  it('styles a selector when given one', () => {
    const style = render(<ScrollbarStyles selector=".jp-Notebook *" />).querySelector('style')!;
    expect(style.textContent).toBe(scrollbarCss('.jp-Notebook *'));
  });
});

describe('ScrollArea', () => {
  it('scrolls, its scroll kept to itself, with the scrollbar', () => {
    const element = render(<ScrollArea data-testid="area">text</ScrollArea>).firstElementChild!;
    const className = [...element.classList].find(name => name.startsWith('bx-'))!;
    const rules = [...document.querySelectorAll('style[data-primer-addons-box]')]
      .flatMap(style => [...((style as HTMLStyleElement).sheet?.cssRules ?? [])].map(rule => rule.cssText))
      .filter(rule => rule.includes(className))
      .join('\n');
    expect(rules).toMatch(/overflow-y: auto/);
    expect(rules).toMatch(/overscroll-behavior: contain/);
  });
});
