/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

import React, { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CollapsibleCard } from '../CollapsibleCard';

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

const header = (card: HTMLElement) => card.querySelector('button') as HTMLButtonElement;

describe('CollapsibleCard', () => {
  it('is a card of the theme: its corner is the theme card corner, nothing drawn by hand', () => {
    const card = render(<CollapsibleCard title="Tools">body</CollapsibleCard>);
    const rules = rulesOf(card);
    expect(rules).toContain('var(--theme-radius-card)');
    expect(rules).toContain('overflow: hidden');
  });

  it('opens and closes from its header, saying so, and shows the body only while open', () => {
    const card = render(
      <CollapsibleCard title="GitHub" meta="12 tools" description="The server's tools" trailing={<span data-trailing="">3 on</span>}>
        <p data-body="">the tools</p>
      </CollapsibleCard>,
    );
    expect(card.textContent).toContain('GitHub');
    expect(card.textContent).toContain('12 tools');
    expect(card.querySelector('[data-trailing]')).not.toBeNull();
    expect(header(card).getAttribute('aria-expanded')).toBe('false');
    expect(card.querySelector('[data-body]')).toBeNull();
    act(() => header(card).click());
    expect(header(card).getAttribute('aria-expanded')).toBe('true');
    const body = card.querySelector('[data-body]')!.parentElement as HTMLElement;
    expect(header(card).getAttribute('aria-controls')).toBe(body.id);
    act(() => header(card).click());
    expect(card.querySelector('[data-body]')).toBeNull();
  });

  it('follows the host when it holds the open state', () => {
    const asked: boolean[] = [];
    const Host = () => {
      const [open, setOpen] = useState(true);
      return (
        <CollapsibleCard
          title="Held"
          open={open}
          onToggle={next => {
            asked.push(next);
            setOpen(next);
          }}
        >
          <p data-body="">x</p>
        </CollapsibleCard>
      );
    };
    const card = render(<Host />);
    expect(card.querySelector('[data-body]')).not.toBeNull();
    act(() => header(card).click());
    expect(asked).toEqual([false]);
    expect(card.querySelector('[data-body]')).toBeNull();
  });

  it('does nothing when there is nothing to open', () => {
    const card = render(
      <CollapsibleCard title="Empty" disabled defaultOpen>
        <p data-body="">x</p>
      </CollapsibleCard>,
    );
    expect(header(card).disabled).toBe(true);
    expect(card.querySelector('[data-body]')).toBeNull();
  });
});
