/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * The layouts: each a `Box` with the CSS of its pattern, its gap on the
 * theme's space scale, every other `Box` prop passed through.
 */

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getBoxCss } from '../../box/Box';
import { Center, Cluster, Grid, HolyGrail, Sidebar, Split, Stack, Switcher, gridAutoColumns, holyGrailTemplate, switchBasis } from '..';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const render = (node: React.ReactNode) => {
  act(() => root.render(node));
  return host.firstElementChild as HTMLElement;
};
const css = (element: Element) => getComputedStyle(element);
/** The rules of an element's class, as written (jsdom computes no `calc`, `min` or container query). */
const rulesOf = (element: Element) =>
  getBoxCss()
    .split('\n')
    .filter(rule => Array.from(element.classList).some(name => rule.includes(`.${name}`)))
    .join('\n');

describe('Stack', () => {
  it('is a column with a gap of 16px by default', () => {
    const stack = render(<Stack><i /><i /></Stack>);
    expect(css(stack).display).toBe('flex');
    expect(css(stack).flexDirection).toBe('column');
    expect(css(stack).gap).toBe('16px');
  });

  it('is a row, wrapping, aligned, and takes a direction per breakpoint', () => {
    const stack = render(<Stack direction="horizontal" wrap align="center" justify="space-between" gap={2} />);
    expect(css(stack).flexDirection).toBe('row');
    expect(css(stack).flexWrap).toBe('wrap');
    expect(css(stack).alignItems).toBe('center');
    expect(css(stack).justifyContent).toBe('space-between');
    expect(css(stack).gap).toBe('8px');
    const responsive = render(<Stack direction={['vertical', null, 'horizontal']} />);
    expect(rulesOf(responsive)).toMatch(/@media screen and \(min-width: ?768px\)\s*\{[^}]*flex-direction: ?row/);
  });

  it('passes Box props and the element through', () => {
    const stack = render(<Stack as="ul" p={3} aria-label="Steps" />);
    expect(stack.tagName).toBe('UL');
    expect(css(stack).paddingTop).toBe('16px');
    expect(stack.getAttribute('aria-label')).toBe('Steps');
  });
});

describe('Cluster', () => {
  it('wraps its items, centred across the line, 8px apart', () => {
    const cluster = render(<Cluster />);
    expect(css(cluster).display).toBe('flex');
    expect(css(cluster).flexWrap).toBe('wrap');
    expect(css(cluster).alignItems).toBe('center');
    expect(css(cluster).gap).toBe('8px');
  });
});

describe('Center', () => {
  it('is a column of a measure in the middle, its gutter outside the measure', () => {
    const center = render(<Center gutter={3} />);
    expect(css(center).maxWidth).toBe('1012px');
    expect(css(center).marginLeft).toBe('auto');
    expect(css(center).marginRight).toBe('auto');
    expect(css(center).boxSizing).toBe('content-box');
    expect(rulesOf(center)).toMatch(/padding-inline: ?16px/);
  });

  it('takes a measure in pixels and centres its children when intrinsic', () => {
    const center = render(<Center maxWidth={640} intrinsic />);
    expect(css(center).maxWidth).toBe('640px');
    expect(css(center).alignItems).toBe('center');
    expect(css(center).textAlign).toBe('center');
  });
});

describe('Grid', () => {
  it('fits as many columns of the minimum width as there is room for, none wider than the grid', () => {
    const grid = render(<Grid />);
    expect(css(grid).display).toBe('grid');
    expect(css(grid).gap).toBe('16px');
    expect(rulesOf(grid)).toContain('repeat(auto-fill, minmax(min(240px, 100%), 1fr))');
    expect(gridAutoColumns('20rem', 'fit')).toBe('repeat(auto-fit, minmax(min(20rem, 100%), 1fr))');
  });

  it('takes a number of equal columns, one or one per breakpoint', () => {
    expect(rulesOf(render(<Grid columns={3} />))).toContain('repeat(3, minmax(0, 1fr))');
    const responsive = rulesOf(render(<Grid columns={[1, 2, null, 4]} />));
    expect(responsive).toContain('repeat(1, minmax(0, 1fr))');
    expect(responsive).toMatch(/min-width: ?544px\)\s*\{[^}]*repeat\(2, minmax\(0, 1fr\)\)/);
    expect(responsive).toMatch(/min-width: ?1012px\)\s*\{[^}]*repeat\(4, minmax\(0, 1fr\)\)/);
  });
});

describe('Sidebar', () => {
  it('puts a side of a set width beside the content, which takes the rest and stacks under its minimum', () => {
    const sidebar = render(<Sidebar aside={<nav>Menu</nav>}><p>Content</p></Sidebar>);
    expect(css(sidebar).flexWrap).toBe('wrap');
    const [aside, main] = Array.from(sidebar.children);
    expect(aside.getAttribute('data-layout-part')).toBe('aside');
    expect(aside.textContent).toBe('Menu');
    expect(css(aside).flexBasis).toBe('280px');
    expect(css(aside).flexGrow).toBe('1');
    expect(main.getAttribute('data-layout-part')).toBe('main');
    expect(css(main).flexGrow).toBe('999');
    expect(rulesOf(main)).toMatch(/min-width: ?min\(50%, 100%\)/);
  });

  it('puts the side after the content at the end', () => {
    const sidebar = render(<Sidebar side="end" sideWidth="20rem" contentMin={400} aside="Side">Content</Sidebar>);
    const [main, aside] = Array.from(sidebar.children);
    expect(main.textContent).toBe('Content');
    expect(css(aside).flexBasis).toBe('20rem');
    expect(rulesOf(main)).toMatch(/min-width: ?min\(400px, 100%\)/);
  });
});

describe('Split', () => {
  it('shares the width between two panes by a ratio and stacks them under a width of its holder', () => {
    const split = render(<Split ratio={[2, 1]} collapseBelow={600}><p>One</p><p>Two</p></Split>);
    const panes = Array.from(split.children);
    expect(panes).toHaveLength(2);
    expect(css(panes[0]).flexGrow).toBe('2');
    expect(css(panes[1]).flexGrow).toBe('1');
    expect(rulesOf(panes[0])).toContain('calc((600px - 100%) * 999)');
    expect(switchBasis('40rem')).toBe('calc((40rem - 100%) * 999)');
  });
});

describe('Switcher', () => {
  it('gives its children equal shares of a row, or a line each under the threshold', () => {
    const switcher = render(<Switcher threshold={480}><i /><i /><i /></Switcher>);
    const rules = rulesOf(switcher);
    expect(rules).toMatch(/> \*\s*\{[^}]*flex-grow: ?1/);
    expect(rules).toContain('calc((480px - 100%) * 999)');
    expect(rules).not.toContain('nth-last-child');
  });

  it('stacks at any width over its limit of children', () => {
    const rules = rulesOf(render(<Switcher limit={4} />));
    expect(rules).toMatch(/nth-last-child\(n ?\+ ?5\)[^{]*\{[^}]*flex-basis: ?100%/);
  });
});

describe('HolyGrail', () => {
  it('is one column in the order of the page, and header / left · main · right / footer in a wide holder', () => {
    const grail = render(
      <HolyGrail header="Header" footer="Footer" left="Left" right="Right" leftWidth={200} collapseBelow={700}>
        Main
      </HolyGrail>,
    );
    expect(rulesOf(grail)).toMatch(/container-type: ?inline-size/);
    const grid = grail.firstElementChild as HTMLElement;
    expect(Array.from(grid.children).map(part => part.getAttribute('data-layout-part'))).toEqual(['header', 'left', 'main', 'right', 'footer']);
    expect(Array.from(grid.children).map(part => part.textContent)).toEqual(['Header', 'Left', 'Main', 'Right', 'Footer']);
    const rules = rulesOf(grid);
    expect(rules).toContain('"header" "left" "main" "right" "footer"');
    expect(rules).toMatch(/@container \(min-width: ?700px\)\s*\{[^}]*grid-template-columns: ?200px minmax\(0, 1fr\) 240px/);
    expect(rules).toContain('"header header header" "left main right" "footer footer footer"');
  });

  it('leaves out the areas it is not given', () => {
    expect(holyGrailTemplate({ header: true, footer: false, left: true, right: false, leftWidth: 240, rightWidth: 240 })).toEqual({
      columns: '240px minmax(0, 1fr)',
      areas: '"header header" "left main"',
      rows: 'auto 1fr',
      stackedAreas: '"header" "left" "main"',
      stackedRows: 'auto auto 1fr',
    });
  });

  it('renders landmarks when asked, divs otherwise', () => {
    const tags = (element: Element) => Array.from((element.firstElementChild as Element).children).map(part => part.tagName);
    expect(tags(render(<HolyGrail header="H" left="L" footer="F">M</HolyGrail>))).toEqual(['DIV', 'DIV', 'DIV', 'DIV']);
    expect(tags(render(<HolyGrail landmarks header="H" left="L" footer="F">M</HolyGrail>))).toEqual(['HEADER', 'ASIDE', 'MAIN', 'FOOTER']);
  });
});
