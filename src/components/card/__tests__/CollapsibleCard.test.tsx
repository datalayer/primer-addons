/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

import React, { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { CollapsibleCard, CollapsibleCardGroup, FilterField, matchesFilter, type CollapsibleCardRow } from '../CollapsibleCard';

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

/** Types into a field the way React hears it. */
const type = (input: HTMLInputElement, value: string) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

const press = (input: HTMLInputElement, key: string): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  act(() => {
    input.dispatchEvent(event);
  });
  return event;
};

const field = (within: HTMLElement) => within.querySelector('input') as HTMLInputElement;
const count = (within: HTMLElement) => within.querySelector('[data-filter-count]')!.textContent;
/** The field's cross: Primer names it `Clear the filter` through its tooltip. */
const clearButton = (within: HTMLElement) => {
  const box = within.matches('[data-filter-field]') ? within : within.querySelector('[data-filter-field]')!;
  const button = box.querySelector('button') as HTMLButtonElement | null;
  if (button) {
    const name = button.getAttribute('aria-label') ?? document.getElementById(button.getAttribute('aria-labelledby') ?? '')?.textContent;
    expect(name).toBe('Clear the filter');
  }
  return button;
};

const toolRows = (server: string, n: number): CollapsibleCardRow[] =>
  Array.from({ length: n }, (_, index) => {
    const name = `${server}_${index % 2 ? 'read' : 'write'}_${index}`;
    return { key: name, text: `${name} ${index % 2 ? 'Reads a record' : 'Writes a record'}`, content: <p data-row={name}>{name}</p> };
  });

const rowsIn = (within: HTMLElement) => Array.from(within.querySelectorAll('[data-row]')).map(row => row.getAttribute('data-row'));

describe('matchesFilter', () => {
  it('keeps a text that has every word typed, whatever the case and the order; a blank filter keeps all', () => {
    expect(matchesFilter('github_create_issue Opens an issue', 'ISSUE github')).toBe(true);
    expect(matchesFilter('github_create_issue Opens an issue', 'issue slack')).toBe(false);
    expect(matchesFilter('anything', '   ')).toBe(true);
  });
});

describe('FilterField', () => {
  it('is a labelled field that says how many it keeps only while something is typed', () => {
    const box = render(<FilterField label="Find a tool" count={3} total={120} />);
    expect(field(box).getAttribute('aria-label')).toBe('Find a tool');
    expect(field(box).getAttribute('placeholder')).toBe('Find a tool');
    expect(count(box)).toBe('');
    expect(box.querySelector('[data-filter-count]')!.getAttribute('role')).toBe('status');
    expect(clearButton(box)).toBeNull();
    type(field(box), 'read');
    expect(field(box).value).toBe('read');
    expect(count(box)).toBe('3 of 120');
    expect(clearButton(box)).not.toBeNull();
  });

  it('is cleared by its cross and by Escape, and leaves Escape alone with nothing typed', () => {
    const heard: string[] = [];
    const box = render(<FilterField label="Find" defaultValue="mail" onChange={value => heard.push(value)} />);
    expect(field(box).value).toBe('mail');
    act(() => clearButton(box)!.click());
    expect(field(box).value).toBe('');
    expect(document.activeElement).toBe(field(box));
    type(field(box), 'send');
    expect(press(field(box), 'Escape').defaultPrevented).toBe(true);
    expect(field(box).value).toBe('');
    expect(heard).toEqual(['', 'send', '']);
    expect(press(field(box), 'Escape').defaultPrevented).toBe(false);
  });

  it('follows the host when it holds what is typed', () => {
    const Host = () => {
      const [value, setValue] = useState('a');
      return (
        <div>
          <FilterField label="Find" value={value} onChange={next => setValue(next.toUpperCase())} />
        </div>
      );
    };
    const box = render(<Host />);
    type(field(box), 'ab');
    expect(field(box).value).toBe('AB');
  });
});

describe('CollapsibleCard, filtered', () => {
  it('draws its rows, and a filter field over them that keeps the rows that match', () => {
    const card = render(
      <CollapsibleCard title="GitHub" defaultOpen rows={toolRows('github', 40)} filter={{ label: 'Find a tool of GitHub', empty: 'No tool matches.' }} />,
    );
    expect(rowsIn(card)).toHaveLength(40);
    expect(field(card).getAttribute('aria-label')).toBe('Find a tool of GitHub');
    expect(card.querySelector('[data-collapsible-kept]')).toBeNull();
    type(field(card), 'read');
    expect(rowsIn(card)).toHaveLength(20);
    expect(count(card)).toBe('20 of 40');
    expect(card.querySelector('[data-collapsible-kept]')!.textContent).toBe('20 of 40');
    type(field(card), 'write github_write_38');
    expect(rowsIn(card)).toEqual(['github_write_38']);
    type(field(card), 'nothing-like-it');
    expect(rowsIn(card)).toHaveLength(0);
    const empty = card.querySelector('[data-filter-empty]') as HTMLElement;
    expect(empty.textContent).toContain('No tool matches.');
    act(() => (empty.querySelector('button') as HTMLButtonElement).click());
    expect(rowsIn(card)).toHaveLength(40);
    expect(card.querySelector('[data-filter-empty]')).toBeNull();
  });

  it('draws no field under the number of rows it is asked from, nor without a filter', () => {
    const short = render(<CollapsibleCard title="Short" defaultOpen rows={toolRows('s', 3)} filter={{ from: 8 }} />);
    expect(rowsIn(short)).toHaveLength(3);
    expect(short.querySelector('input')).toBeNull();
    act(() => root?.unmount());
    host?.remove();
    const plain = render(<CollapsibleCard title="Plain" defaultOpen rows={toolRows('p', 12)} />);
    expect(rowsIn(plain)).toHaveLength(12);
    expect(plain.querySelector('input')).toBeNull();
  });

  it('keeps what is typed while it is closed', () => {
    const card = render(<CollapsibleCard title="GitHub" defaultOpen rows={toolRows('github', 10)} filter />);
    type(field(card), 'read');
    act(() => header(card).click());
    expect(card.querySelector('input')).toBeNull();
    expect(card.querySelector('[data-collapsible-kept]')!.textContent).toBe('5 of 10');
    act(() => header(card).click());
    expect(field(card).value).toBe('read');
    expect(rowsIn(card)).toHaveLength(5);
  });
});

describe('CollapsibleCardGroup', () => {
  const group = (extra?: React.ReactNode) => (
    <CollapsibleCardGroup filter={{ label: 'Find a tool', empty: 'No tool matches.' }} toolbar={<span data-toolbar="">all</span>}>
      <CollapsibleCard title="GitHub" rows={toolRows('github', 30)} data-card="github" />
      <CollapsibleCard title="Slack" rows={toolRows('slack', 20)} data-card="slack" />
      <CollapsibleCard title="Notes" filterText="notes memory" data-card="notes">
        <p data-body="">free text</p>
      </CollapsibleCard>
      {extra}
    </CollapsibleCardGroup>
  );
  const cards = (within: HTMLElement) => Array.from(within.querySelectorAll('[data-card]')).map(card => card.getAttribute('data-card'));
  const cardOf = (within: HTMLElement, name: string) => within.querySelector(`[data-card="${name}"]`) as HTMLElement;

  it('puts one labelled field above the cards, beside the host\'s controls, the cards closed as they were', () => {
    const box = render(group());
    expect(field(box).getAttribute('aria-label')).toBe('Find a tool');
    expect(box.querySelector('[data-toolbar]')).not.toBeNull();
    expect(cards(box)).toEqual(['github', 'slack', 'notes']);
    expect(rowsIn(box)).toHaveLength(0);
    expect(count(box)).toBe('');
  });

  it('keeps the rows that match in each card, opens those cards, hides the others and counts across them', () => {
    const box = render(group());
    type(field(box), 'slack read');
    expect(cards(box)).toEqual(['slack']);
    expect(header(cardOf(box, 'slack')).getAttribute('aria-expanded')).toBe('true');
    expect(rowsIn(box)).toHaveLength(10);
    expect(count(box)).toBe('10 of 51');
    expect(cardOf(box, 'slack').querySelector('[data-collapsible-kept]')!.textContent).toBe('10 of 20');
    // A card closed while filtering stays closed; the filter gone, the cards are as before it.
    act(() => header(cardOf(box, 'slack')).click());
    expect(rowsIn(box)).toHaveLength(0);
    expect(press(field(box), 'Escape').defaultPrevented).toBe(true);
    expect(cards(box)).toEqual(['github', 'slack', 'notes']);
    expect(rowsIn(box)).toHaveLength(0);
    expect(header(cardOf(box, 'github')).getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps every row of a card the filter names, and finds a card without rows by its text', () => {
    const box = render(group());
    type(field(box), 'GitHub');
    expect(cards(box)).toEqual(['github']);
    expect(rowsIn(box)).toHaveLength(30);
    type(field(box), 'memory');
    expect(cards(box)).toEqual(['notes']);
    expect(box.querySelector('[data-body]')).not.toBeNull();
    expect(count(box)).toBe('1 of 51');
  });

  it('says so where nothing matches, with a way back', () => {
    const box = render(group());
    type(field(box), 'zzz');
    expect(cards(box)).toEqual([]);
    expect(count(box)).toBe('0 of 51');
    const empty = box.querySelector('[data-filter-empty]') as HTMLElement;
    expect(empty.textContent).toContain('No tool matches.');
    act(() => (empty.querySelector('button') as HTMLButtonElement).click());
    expect(cards(box)).toEqual(['github', 'slack', 'notes']);
    expect(box.querySelector('[data-filter-empty]')).toBeNull();
  });

  it('follows the host when it holds the filter and the open state, and a card\'s own filter narrows what the group kept', () => {
    const Host = () => {
      const [value, setValue] = useState('read');
      return (
        <CollapsibleCardGroup filter={{ label: 'Find', value, onChange: setValue }}>
          <CollapsibleCard title="GitHub" open rows={toolRows('github', 30)} filter={{ label: 'Within GitHub' }} data-card="github" />
        </CollapsibleCardGroup>
      );
    };
    const box = render(<Host />);
    const [outer, inner] = Array.from(box.querySelectorAll('input')) as HTMLInputElement[];
    expect(outer.value).toBe('read');
    expect(rowsIn(box)).toHaveLength(15);
    type(inner, '_1');
    // github_read_1, _11, _13, _15, _17, _19
    expect(rowsIn(box)).toHaveLength(6);
    expect(cardOf(box, 'github').querySelector('[data-collapsible-kept]')!.textContent).toBe('6 of 30');
    type(outer, '');
    expect(rowsIn(box)).toHaveLength(11);
  });

  it('is a plain stack of cards without a filter', () => {
    const box = render(
      <CollapsibleCardGroup filter={false}>
        <CollapsibleCard title="GitHub" rows={toolRows('github', 3)} data-card="github" />
      </CollapsibleCardGroup>,
    );
    expect(box.querySelector('input')).toBeNull();
    expect(cards(box)).toEqual(['github']);
  });
});
