/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * `Notice` is a `Card` in a tone: the theme's variables for its ground,
 * hairline and corner, a title over a body, an octicon, actions, and a
 * cross that takes it away.
 */

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { AlertIcon } from '@primer/octicons-react';
import { Notice, NOTICE_TONE_ATTRIBUTE, type NoticeTone } from '../Notice';

beforeAll(() => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | null = null;
let host: HTMLElement | null = null;

const render = (node: React.ReactNode): HTMLElement => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(node));
  return host.firstElementChild as HTMLElement;
};

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

/** The rules of the element's own class. */
const rulesOf = (element: HTMLElement): string => {
  const className = Array.from(element.classList).find(name => name.startsWith('bx-'));
  expect(className).toBeTruthy();
  return Array.from(document.querySelectorAll<HTMLStyleElement>('style[data-primer-addons-box]'))
    .flatMap(style => Array.from(style.sheet?.cssRules ?? []))
    .map(rule => rule.cssText)
    .filter(text => text.includes(`.${className}`))
    .join('\n');
};

describe('Notice', () => {
  it('is a card of the theme: a hairline, the theme card corner, no shadow, nothing drawn by hand', () => {
    const notice = render(<Notice title="Nothing decided yet">Decisions show here.</Notice>);
    const rules = rulesOf(notice);
    expect(notice.getAttribute(NOTICE_TONE_ATTRIBUTE)).toBe('neutral');
    expect(rules).toContain('var(--bgColor-muted)');
    expect(rules).toContain('var(--borderColor-default)');
    expect(rules).toContain('var(--theme-radius-card)');
    expect(rules).not.toContain('rgba(');
    expect(rules).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
    expect(rules).not.toContain('--shadow-resting');
  });

  it.each<[NoticeTone, string, string]>([
    ['accent', '--bgColor-accent-muted', '--borderColor-accent-muted'],
    ['success', '--bgColor-success-muted', '--borderColor-success-muted'],
    ['attention', '--bgColor-attention-muted', '--borderColor-attention-muted'],
    ['danger', '--bgColor-danger-muted', '--borderColor-danger-muted'],
  ])('%s: the tone\'s wash and its muted hairline', (tone, ground, hairline) => {
    const notice = render(<Notice tone={tone} title="t" />);
    const rules = rulesOf(notice);
    expect(notice.getAttribute(NOTICE_TONE_ATTRIBUTE)).toBe(tone);
    expect(rules).toContain(`var(${ground})`);
    expect(rules).toContain(`var(${hairline})`);
  });

  it('edge: the page\'s surface, the tone along the leading edge', () => {
    const rules = rulesOf(render(<Notice tone="attention" appearance="edge" title="t" />));
    expect(rules).toContain('var(--bgColor-default)');
    expect(rules).not.toContain('var(--bgColor-attention-muted)');
    expect(rules).toMatch(/border-left-color:\s*var\(--bgColor-attention-emphasis\)/);
    expect(rules).toMatch(/border-left:\s*3px solid|border-left-width:\s*3px/);
  });

  it('shows a title over a body, the body alone, or the title alone', () => {
    const both = render(<Notice title="3 tools changed">Asked about each time.</Notice>);
    expect(both.querySelector('[data-notice-title]')?.textContent).toBe('3 tools changed');
    expect(both.querySelector('[data-notice-body]')?.textContent).toBe('Asked about each time.');
    // Under a title the body is the quieter line.
    expect(rulesOf(both.querySelector('[data-notice-body]') as HTMLElement)).toContain('var(--fgColor-muted)');
    act(() => root!.render(<Notice>Only a sentence.</Notice>));
    const alone = host!.firstElementChild as HTMLElement;
    expect(alone.querySelector('[data-notice-title]')).toBeNull();
    expect(rulesOf(alone.querySelector('[data-notice-body]') as HTMLElement)).toContain('var(--fgColor-default)');
    act(() => root!.render(<Notice title="Only a title" />));
    expect(host!.querySelector('[data-notice-body]')).toBeNull();
  });

  it('draws the octicon in the tone\'s colour, hidden from assistive technology', () => {
    const notice = render(<Notice tone="attention" icon={AlertIcon} title="t" />);
    const svg = notice.querySelector('svg') as SVGElement;
    expect(svg).toBeTruthy();
    const holder = svg.parentElement as HTMLElement;
    expect(holder.getAttribute('aria-hidden')).toBe('true');
    expect(rulesOf(holder)).toContain('var(--fgColor-attention)');
    expect(render(<Notice title="t" />).querySelector('svg')).toBeNull();
  });

  it('says nothing to assistive technology unless the host gives a role, and takes Card props', () => {
    expect(render(<Notice title="t" />).getAttribute('role')).toBeNull();
    const notice = render(<Notice as="li" role="status" data-testid="n" title="t" />);
    expect(notice.tagName).toBe('LI');
    expect(notice.getAttribute('role')).toBe('status');
    expect(notice.getAttribute('data-testid')).toBe('n');
  });

  it('onClick: the icon and the text are one button, the actions outside it', () => {
    const onClick = vi.fn();
    const onAction = vi.fn();
    const notice = render(
      <Notice icon={AlertIcon} title="2 actions wait" onClick={onClick} actions={<button data-act="" onClick={onAction}>Open</button>}>
        Denied if nobody answers.
      </Notice>
    );
    const main = notice.querySelector('button[type="button"]:not([data-act])') as HTMLButtonElement;
    expect(main.textContent).toBe('2 actions waitDenied if nobody answers.');
    expect(main.querySelector('svg')).toBeTruthy();
    expect(main.querySelector('[data-act]')).toBeNull();
    act(() => main.click());
    expect(onClick).toHaveBeenCalledTimes(1);
    act(() => (notice.querySelector('[data-act]') as HTMLButtonElement).click());
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    // Without onClick there is no button but the host's own.
    expect(render(<Notice title="t" actions={<button data-act="">Open</button>} />).querySelectorAll('button')).toHaveLength(1);
  });

  it('onDismiss: a named cross takes the notice away and tells the host', () => {
    const onDismiss = vi.fn();
    render(<Notice title="t" onDismiss={onDismiss} dismissLabel="Hide this" />);
    const cross = host!.querySelector('button[aria-label="Hide this"]') as HTMLButtonElement;
    expect(cross).toBeTruthy();
    act(() => cross.click());
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(host!.firstElementChild).toBeNull();
    // No cross without it; "Dismiss" when the host names nothing.
    expect(render(<Notice title="t" />).querySelector('button')).toBeNull();
    expect(render(<Notice title="t" onDismiss={() => undefined} />).querySelector('button[aria-label="Dismiss"]')).toBeTruthy();
  });
});
