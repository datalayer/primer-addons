/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * A theme's own stylesheet: injected by the theme provider for
 * its element and for the portal root, removed when the theme changes; none
 * for a theme that has none. And the `agent` theme's: its controls as pills,
 * through selectors that still match the installed Primer.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { DatalayerThemeProvider } from '../DatalayerThemeProvider';
import { themeConfigs, type ThemeVariant } from '../themeRegistry';
import { agentControlsCss } from '../themes/agentTheme';
import { primerComponentSelectors, primerComponentsCss } from '../css/primerComponentsCss';
import {
  PRIMER_PORTAL_ROOT_ID,
  THEME_SCOPE_ATTRIBUTE,
  THEME_STYLESHEET_ATTRIBUTE,
} from '../../utils/Portals';

beforeAll(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom's CSS parser predates `@scope`; browsers have it, and the text is what is tested.
  const error = console.error;
  vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
    if (String((args[0] as Error)?.message ?? args[0]).includes('Could not parse CSS stylesheet')) return;
    error(...args);
  });
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })) as any;
  }
});

const stylesheets = () =>
  Array.from(document.head.querySelectorAll<HTMLStyleElement>(`style[${THEME_STYLESHEET_ATTRIBUTE}]`));

let root: Root | null = null;
let host: HTMLElement | null = null;

const render = (node: React.ReactNode) => {
  if (!host) {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  }
  act(() => root!.render(node));
};

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

const themed = (variant: ThemeVariant, children?: React.ReactNode) => (
  <DatalayerThemeProvider
    colorMode="light"
    theme={themeConfigs[variant].primerTheme}
    themeStyles={themeConfigs[variant].themeStyles}
  >
    {children ?? <button>Go</button>}
  </DatalayerThemeProvider>
);

// Sand, ivory and sun draw their pill controls from the rounded shape.
const WITH_STYLESHEET = ['agent', 'metal', 'vscode', 'matrix', 'sand', 'ivory', 'sun'];

describe('a theme without a stylesheet', () => {
  it('is every theme but agent, metal, vscode, matrix, sand, ivory and sun', () => {
    for (const [name, config] of Object.entries(themeConfigs)) {
      expect(config.themeStyles.css !== undefined, name).toBe(WITH_STYLESHEET.includes(name));
    }
  });

  for (const name of Object.keys(themeConfigs).filter(n => !WITH_STYLESHEET.includes(n)) as ThemeVariant[]) {
    it(`${name} gets nothing injected`, () => {
      render(themed(name));
      expect(stylesheets()).toHaveLength(0);
    });
  }
});

describe('a theme with a stylesheet', () => {
  it('is injected once, for its element and for the portal root', () => {
    render(themed('agent'));
    const sheets = stylesheets();
    expect(sheets).toHaveLength(1);
    const scope = sheets[0].getAttribute(THEME_STYLESHEET_ATTRIBUTE)!;
    expect(document.querySelector(`[${THEME_SCOPE_ATTRIBUTE}="${scope}"]`)).not.toBeNull();
    const text = sheets[0].textContent!;
    expect(text).toContain(`@scope ([${THEME_SCOPE_ATTRIBUTE}="${scope}"])`);
    expect(text).toContain(`@scope (#${PRIMER_PORTAL_ROOT_ID})`);
    // Stopping at any provider nested inside.
    expect(text).toContain(`to ([${THEME_SCOPE_ATTRIBUTE}]:not(`);
    expect(text).toContain(agentControlsCss);
  });

  it('is removed when the theme changes, and when the provider goes', () => {
    render(themed('agent'));
    expect(stylesheets()).toHaveLength(1);
    render(themed('datalayer'));
    expect(stylesheets()).toHaveLength(0);
    render(themed('agent'));
    expect(stylesheets()).toHaveLength(1);
    act(() => root?.unmount());
    root = null;
    expect(stylesheets()).toHaveLength(0);
  });

  it('is not written on the page by a provider inside a themed element, not even once', () => {
    // An application embedded in another product's page: the
    // page's <body> and its portal root are the page's.
    document.body.removeAttribute('style');
    document.body.removeAttribute('data-color-mode');
    document.getElementById(PRIMER_PORTAL_ROOT_ID)?.remove();
    render(<div data-color-mode="light">{themed('agent')}</div>);
    expect(document.body.getAttribute('style') ?? '').toBe('');
    expect(document.body.getAttribute('data-color-mode')).toBeNull();
    expect(document.getElementById(PRIMER_PORTAL_ROOT_ID)).toBeNull();
    const sheets = stylesheets();
    expect(sheets).toHaveLength(1);
    expect(sheets[0].textContent).not.toContain(PRIMER_PORTAL_ROOT_ID);
  });

  it('is written on the page by a provider inside the application\'s own Primer wrapper', () => {
    // The landing wraps everything in Primer's BaseStyles, marked as its own.
    document.getElementById(PRIMER_PORTAL_ROOT_ID)?.remove();
    render(
      <div data-color-mode="light" data-datalayer-app-root="">
        {themed('agent')}
      </div>,
    );
    expect(document.getElementById(PRIMER_PORTAL_ROOT_ID)).not.toBeNull();
    const sheets = stylesheets();
    expect(sheets).toHaveLength(1);
    expect(sheets[0].textContent).toContain(PRIMER_PORTAL_ROOT_ID);
  });

  it('is not injected for the portal root by a nested provider', () => {
    render(themed('datalayer', themed('agent')));
    const sheets = stylesheets();
    expect(sheets).toHaveLength(1);
    expect(sheets[0].textContent).not.toContain(PRIMER_PORTAL_ROOT_ID);
  });
});

/* ─── The agent theme's selectors, against the installed Primer ─────── */

const primerLib = dirname(createRequire(import.meta.url).resolve('@primer/react'));

const filesUnder = (dir: string, ext: string): string[] =>
  readdirSync(dir).flatMap(entry => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return filesUnder(path, ext);
    return path.endsWith(ext) ? [path] : [];
  });

describe("the theme's drawing of Primer's components", () => {
  const primerCss = filesUnder(primerLib, '.css').map(f => readFileSync(f, 'utf8')).join('\n');
  const toggleJs = readFileSync(join(primerLib, 'ToggleSwitch', 'ToggleSwitch.js'), 'utf8');

  it('matches class names the installed Primer has', () => {
    for (const [name, selector] of Object.entries(primerComponentSelectors)) {
      const prefix = /^\[class\*="([^"]+)"\]$/.exec(selector)![1];
      if (prefix.startsWith('prc-')) {
        expect(primerCss.includes(`.${prefix.replace(/-$/, '')}-`), name).toBe(true);
      } else {
        // A styled-component, by the display name in its class.
        expect(toggleJs.includes(`displayName: "${prefix.replace(/-$/, '')}"`), name).toBe(true);
      }
    }
  });

  it('is nothing for a shape that says nothing about them', () => {
    expect(primerComponentsCss({})).toBe('');
    expect(primerComponentsCss({ radiusCard: '20px' })).toBe('');
  });

  it('makes every single-line control a pill of the theme\'s corner, but a text area', () => {
    const css = primerComponentsCss({ radiusControl: '999px' });
    const rule = /([^{}]+)\{\s*--borderRadius-medium: var\(--theme-radius-control\);\s*border-radius: var\(--theme-radius-control\);\s*\}/.exec(
      css,
    );
    expect(rule).not.toBeNull();
    const selectors = rule![1].split(',').map(x => x.trim());
    const s = primerComponentSelectors;
    expect(selectors).toEqual([
      `:scope ${s.button}`,
      `:scope ${s.textInput}:not(:has(${s.textArea}))`,
      `:scope ${s.segmentedControl}`,
      `:scope ${s.underlineTab}`,
      `:scope ${s.toggleTrack}`,
      `:scope ${s.toggleKnob}`,
    ]);
    // A button group: its two ends, through the token Primer draws them with.
    expect(css).toContain(`:scope ${s.buttonGroup} {\n  --borderRadius-medium: var(--theme-radius-control);\n}`);
    // A select's options, where the browser lets a page draw them: the theme's overlay corner and ground, rounded rows, the chosen one in the accent.
    expect(css).toContain(`@supports (appearance: base-select) {\n:scope ${s.select},\n:scope ${s.select}::picker(select) {\n  appearance: base-select;\n}`);
    // The select keeps Primer's box: one line, centred, room for Primer's arrow at its end.
    expect(css).toContain(`:scope ${s.select} {\n  align-items: center;\n  padding-block: 0;\n  min-block-size: 0;\n  white-space: nowrap;\n  padding-inline-end: var(--base-size-24, 1.5rem);\n}`);
    expect(css).toContain('border-radius: var(--theme-radius-overlay, 12px);');
    expect(css).toContain(`:scope ${s.select} option:checked {\n  background-color: var(--bgColor-accent-muted);`);
    // A disabled option, or one in a disabled group, stays apart from the ones that can be chosen.
    expect(css).toContain(`:scope ${s.select} option:disabled,\n:scope ${s.select} optgroup:disabled option {\n  background-color: transparent;\n  color: var(--fgColor-disabled);\n  font-weight: normal;\n  cursor: not-allowed;\n}`);
    // Nothing else is touched: no overlay, no list item, no card, no table.
    expect(css).not.toMatch(/Overlay|ActionList|borderRadius-large|DataTable/);
  });

  it("draws a data table's corner, header and hairline, each only when the theme says it", () => {
    const s = primerComponentSelectors;
    const radius = primerComponentsCss({ radiusTable: '14px' });
    expect(radius).toContain(`:scope ${s.table} {\n  --table-border-radius: var(--theme-radius-table);\n}`);
    expect(radius).not.toMatch(/TableHeader|TableCell/);
    const header = primerComponentsCss({ tableHeaderBg: 'x', tableHeaderFg: 'y', tableBorder: 'z' });
    expect(header).toContain('background-color: var(--theme-table-header-bg);');
    expect(header).toContain('color: var(--theme-table-header-fg);');
    expect(header).toContain(`:scope ${s.tableHeader},\n:scope ${s.tableCell} {\n  border-color: var(--theme-table-border);\n}`);
  });

  it("is the agent theme's, from its shape: pills and rounder tables, then its own rules", () => {
    expect(agentControlsCss).toContain('border-radius: var(--theme-radius-control);');
    expect(agentControlsCss).toContain('--table-border-radius: var(--theme-radius-table);');
    expect(agentControlsCss).toContain(':scope strong');
    expect(agentControlsCss).not.toMatch(/--agent-radius-control/);
  });
});
