/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * `showThemeChooser={false}`: the appearance controls are light, dark and
 * system alone — no theme swatch, no preview — for a site that wears one
 * theme; and they need no theme callback then.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AppearanceControls } from '../AppearanceControls';
import { themeConfigs, themeVariants } from '../../../theme';

beforeAll(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  // jsdom has none; Primer's segmented control asks for the viewport's width.
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
});

let root: Root | null = null;
let host: HTMLElement | null = null;

const render = (node: React.ReactNode): HTMLElement => {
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

const themeButtons = (element: HTMLElement): string[] =>
  themeVariants
    .map(variant => themeConfigs[variant].label)
    .filter(label => element.querySelector(`button[aria-label="${label}"]`));

/**
 * The colour-mode switch's buttons, each named by its tooltip (Primer's
 * label tooltip: the button is labelled by the tooltip's text).
 */
const colorModeButtons = (element: HTMLElement): HTMLButtonElement[] =>
  Array.from(
    element.querySelectorAll<HTMLButtonElement>(
      '[aria-label="Color mode"] button',
    ),
  );

const accessibleName = (button: HTMLElement): string => {
  const label = button.getAttribute('aria-label');
  if (label) return label;
  const ids = (button.getAttribute('aria-labelledby') ?? '').split(/\s+/);
  return ids
    .map(id => document.getElementById(id)?.textContent ?? '')
    .join(' ')
    .trim();
};

const colorModeNames = (element: HTMLElement): string[] =>
  colorModeButtons(element).map(accessibleName);

describe('the colour-mode switch', () => {
  it('gives each choice a tooltip that names it: Light, Dark, System', () => {
    for (const layout of ['stacked', 'inline'] as const) {
      const element = render(
        <AppearanceControls
          withStore={false}
          layout={layout}
          colorMode="dark"
          themeVariant="agent"
          onColorModeChange={() => undefined}
          showThemeChooser={false}
        />,
      );
      const buttons = colorModeButtons(element);
      expect(buttons.length).toBe(3);
      const tooltips = buttons.map(button => {
        const id = button.getAttribute('aria-labelledby');
        expect(id).toBeTruthy();
        const tooltip = document.getElementById(id!);
        // Primer's tooltip: a popover of its own, beside the button.
        expect(tooltip).toBeTruthy();
        expect(tooltip).not.toBe(button);
        expect(tooltip!.hasAttribute('popover')).toBe(true);
        return tooltip!.textContent;
      });
      expect(tooltips).toEqual(['Light', 'Dark', 'System']);
      expect(colorModeNames(element)).toEqual(['Light', 'Dark', 'System']);
      act(() => root?.unmount());
      host?.remove();
      root = null;
      host = null;
    }
  });

  it('picks the mode of the choice clicked', () => {
    const chosen: string[] = [];
    const element = render(
      <AppearanceControls
        withStore={false}
        colorMode="light"
        themeVariant="agent"
        onColorModeChange={mode => chosen.push(mode)}
        showThemeChooser={false}
      />,
    );
    const [, dark, system] = colorModeButtons(element);
    act(() => dark.click());
    act(() => system.click());
    expect(chosen).toEqual(['dark', 'auto']);
  });
});

describe('the appearance controls without the theme chooser', () => {
  it('offer light, dark and system, and no theme', () => {
    for (const layout of ['stacked', 'inline'] as const) {
      const element = render(
        <AppearanceControls
          withStore={false}
          layout={layout}
          colorMode="dark"
          themeVariant="agent"
          onColorModeChange={() => undefined}
          showThemeChooser={false}
          showThemePreviews
        />,
      );
      expect(colorModeNames(element)).toEqual(['Light', 'Dark', 'System']);
      expect(themeButtons(element)).toEqual([]);
      expect(element.textContent).not.toContain('Show preview');
      act(() => root?.unmount());
      host?.remove();
      root = null;
      host = null;
    }
  });

  it('with the chooser, still show every theme, and need its callback', () => {
    const element = render(
      <AppearanceControls
        withStore={false}
        colorMode="dark"
        themeVariant="agent"
        onColorModeChange={() => undefined}
        onThemeChange={() => undefined}
      />,
    );
    expect(themeButtons(element).length).toBe(themeVariants.length);
    act(() => root?.unmount());
    host?.remove();
    root = null;
    host = null;
    expect(() =>
      render(
        <AppearanceControls
          withStore={false}
          colorMode="dark"
          themeVariant="agent"
          onColorModeChange={() => undefined}
        />,
      ),
    ).toThrow(/onThemeChange/);
  });
});

describe('the appearance menu without the theme chooser', () => {
  it('sizes its overlay to the switch, not to the swatches', () => {
    const menu = readFileSync(join(__dirname, '..', 'AppearanceMenu.tsx'), 'utf8');
    const circle = readFileSync(join(__dirname, '..', 'ColorModeCircle.tsx'), 'utf8');
    expect(menu).toContain("hoverOverlayMinWidth={showThemeChooser ? 340 : 'auto'}");
    expect(circle).toContain('minWidth: hoverOverlayMinWidth,');
  });
});
