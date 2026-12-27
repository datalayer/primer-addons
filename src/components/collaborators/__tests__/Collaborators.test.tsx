/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * `Collaborators` draws who is present as a stack of avatars, and does not
 * redraw them for a presence tick that says nothing new.
 */

import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@primer/react';

/** How many times each avatar was drawn, by name. */
const draws = vi.hoisted(() => new Map<string, number>());

vi.mock('../../entity-avatar/EntityAvatar', async original => {
  const actual = await original<typeof import('../../entity-avatar/EntityAvatar')>();
  return {
    ...actual,
    EntityAvatar: (props: import('../../entity-avatar/EntityAvatar').EntityAvatarProps) => {
      const name = props.name ?? '';
      draws.set(name, (draws.get(name) ?? 0) + 1);
      return actual.EntityAvatar(props);
    },
  };
});

import { CollaboratorCursorLabel, Collaborators, type Collaborator } from '..';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// jsdom has no `matchMedia`, which Primer's overlay asks for its layout.
window.matchMedia ??= ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
  dispatchEvent: () => false,
})) as typeof window.matchMedia;

const ADA: Collaborator = { id: 'a', name: 'Ada Lovelace', color: '#1a7f37', detail: 'Slide 3' };
const BOB: Collaborator = { id: 'b', name: 'Bob Stone', color: '#cf222e', focused: false, detail: 'Cell 5' };
const CYD: Collaborator = { id: 'c', name: 'Cyd Charisse', color: '#0969da', focused: true };
const DEE: Collaborator = { id: 'd', name: 'Dee Dee', color: '#9a6700', detail: 'Sheet1!B2:C4' };

let host: HTMLDivElement;
let root: Root;

const render = (node: ReactNode) => act(() => root.render(node));
const items = () => Array.from(host.querySelectorAll<HTMLElement>('li[data-collaborator]'));
const ids = () => items().map(item => item.dataset.collaborator);

beforeEach(() => {
  draws.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe('Collaborators', () => {
  it('renders nothing for an empty list', () => {
    render(<Collaborators collaborators={[]} />);
    expect(host.innerHTML).toBe('');
  });

  it('renders placeholders for an empty list that is loading', () => {
    render(<Collaborators collaborators={[]} loading />);
    const status = host.querySelector('[role="status"]')!;
    expect(status.getAttribute('aria-busy')).toBe('true');
    expect(status.getAttribute('aria-label')).toBe('Collaborators');
    expect(status.children.length).toBe(3);
  });

  it('is a labelled list, ordered by id whatever order it is given', () => {
    render(<Collaborators collaborators={[CYD, ADA, BOB]} aria-label="In this deck" />);
    const list = host.querySelector('ul')!;
    expect(list.getAttribute('aria-label')).toBe('In this deck');
    expect(ids()).toEqual(['a', 'b', 'c']);
    render(<Collaborators collaborators={[BOB, CYD, ADA]} aria-label="In this deck" />);
    expect(ids()).toEqual(['a', 'b', 'c']);
  });

  it('draws a person present twice once', () => {
    render(<Collaborators collaborators={[ADA, BOB, { ...ADA }]} />);
    expect(ids()).toEqual(['a', 'b']);
  });

  it('names each avatar, with where they are, and dims who is not focused', () => {
    render(<Collaborators collaborators={[ADA, BOB, CYD]} />);
    const [ada, bob, cyd] = items();
    expect(ada.querySelector('[role="img"][tabindex="0"]')!.getAttribute('aria-label')).toBe('Ada Lovelace, Slide 3');
    expect(bob.querySelector('[role="img"][tabindex="0"]')!.getAttribute('aria-label')).toBe('Bob Stone, Cell 5, away');
    expect(cyd.querySelector('[role="img"][tabindex="0"]')!.getAttribute('aria-label')).toBe('Cyd Charisse');
    expect(ada.hasAttribute('data-dimmed')).toBe(false);
    expect(bob.hasAttribute('data-dimmed')).toBe(true);
    expect(cyd.hasAttribute('data-dimmed')).toBe(false);
    expect(host.querySelector('button')).toBeNull();
  });

  it("rings an avatar in the collaborator's colour", () => {
    render(<Collaborators collaborators={[ADA]} />);
    const avatar = host.querySelector<HTMLElement>('[data-entity-avatar]')!;
    expect(avatar.style.boxShadow).toContain('#1a7f37');
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
  });

  it('makes avatars buttons with onSelect, and calls the latest one', () => {
    const first = vi.fn();
    const second = vi.fn();
    render(<Collaborators collaborators={[ADA, BOB]} onSelect={first} />);
    // A new function and a new array that say the same: nothing redraws,
    // and the new function is still the one called.
    render(<Collaborators collaborators={[{ ...ADA }, { ...BOB }]} onSelect={second} />);
    const button = items()[1].querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Bob Stone, Cell 5, away');
    act(() => button.click());
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(second.mock.calls[0][0]).toMatchObject({ id: 'b', name: 'Bob Stone' });
  });

  it('does not redraw avatars for a tick with the same data', () => {
    render(<Collaborators collaborators={[ADA, BOB, CYD]} />);
    const before = new Map(draws);
    render(<Collaborators collaborators={[{ ...ADA }, { ...BOB }, { ...CYD }]} />);
    expect(new Map(draws)).toEqual(before);
  });

  it('redraws only the avatar that changed', () => {
    render(<Collaborators collaborators={[ADA, BOB, CYD]} />);
    const before = new Map(draws);
    render(<Collaborators collaborators={[ADA, { ...BOB, color: '#8250df' }, CYD]} />);
    expect(draws.get('Ada Lovelace')).toBe(before.get('Ada Lovelace'));
    expect(draws.get('Cyd Charisse')).toBe(before.get('Cyd Charisse'));
    expect(draws.get('Bob Stone')).toBe(before.get('Bob Stone')! + 1);
  });

  it('does not redraw the others when somebody joins', () => {
    render(<Collaborators collaborators={[ADA, CYD]} />);
    const before = new Map(draws);
    render(<Collaborators collaborators={[ADA, BOB, CYD]} />);
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(draws.get('Ada Lovelace')).toBe(before.get('Ada Lovelace'));
    expect(draws.get('Cyd Charisse')).toBe(before.get('Cyd Charisse'));
  });

  it('puts those past max behind a +N chip that opens their list', () => {
    const onSelect = vi.fn();
    // Primer's overlay reads Primer's theme, as it finds it in any page.
    render(
      <ThemeProvider>
        <Collaborators collaborators={[DEE, CYD, BOB, ADA]} max={2} onSelect={onSelect} />
      </ThemeProvider>,
    );
    expect(ids()).toEqual(['a', 'b']);
    const chip = host.querySelector<HTMLButtonElement>('[data-collaborators-more] button')!;
    expect(chip.textContent).toBe('+2');
    expect(chip.getAttribute('aria-label')).toBe('2 more collaborators');
    expect(chip.getAttribute('aria-expanded')).not.toBe('true');

    act(() => chip.click());
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-label')).toBe('2 more collaborators');
    const rows = Array.from(dialog.querySelectorAll<HTMLElement>('li[data-collaborator]'));
    expect(rows.map(row => row.dataset.collaborator)).toEqual(['c', 'd']);
    expect(rows[1].textContent).toContain('Dee Dee');
    expect(rows[1].textContent).toContain('Sheet1!B2:C4');

    act(() => rows[1].querySelector('button')!.click());
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({ id: 'd' });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('has no chip at max', () => {
    render(<Collaborators collaborators={[ADA, BOB]} max={2} />);
    expect(host.querySelector('[data-collaborators-more]')).toBeNull();
  });

  it('shows a card with the name and detail on hover, and takes it away after', () => {
    vi.useFakeTimers();
    render(<Collaborators collaborators={[ADA, BOB]} />);
    const ada = items()[0];
    act(() => {
      ada.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    });
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(250);
    });
    const card = document.querySelector('[role="tooltip"]')!;
    expect(card.textContent).toContain('Ada Lovelace');
    expect(card.textContent).toContain('Slide 3');

    act(() => {
      ada.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }));
    });
    act(() => {
      vi.advanceTimersByTime(150);
    });
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('shows the card on keyboard focus, and Escape closes it', () => {
    vi.useFakeTimers();
    render(<Collaborators collaborators={[ADA, BOB]} />);
    const bob = items()[1].querySelector<HTMLElement>('[tabindex="0"]')!;
    act(() => bob.focus());
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(document.querySelector('[role="tooltip"]')!.textContent).toContain('Bob Stone');
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('does not redraw avatars when a card opens', () => {
    vi.useFakeTimers();
    render(<Collaborators collaborators={[ADA, BOB]} />);
    const before = new Map(draws);
    act(() => {
      items()[0].dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    });
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(document.querySelector('[role="tooltip"]')).not.toBeNull();
    expect(new Map(draws)).toEqual(before);
  });
});

describe('CollaboratorCursorLabel', () => {
  it("is the name on the collaborator's colour, in a text colour that reads on it", () => {
    render(
      <>
        <CollaboratorCursorLabel name="Ada" color="#0a3069" />
        <CollaboratorCursorLabel name="Bob" color="#ffd33d" style={{ position: 'absolute', top: 4 }} />
        <CollaboratorCursorLabel name="Cyd" color="var(--dla-collaborator-color1)" />
      </>,
    );
    const [ada, bob, cyd] = Array.from(host.querySelectorAll<HTMLElement>('[data-collaborator-cursor-label]'));
    expect(ada.textContent).toBe('Ada');
    expect(ada.style.backgroundColor).toBe('rgb(10, 48, 105)');
    expect(ada.style.color).toBe('rgb(255, 255, 255)');
    expect(bob.style.color).toBe('rgb(0, 0, 0)');
    expect(bob.style.position).toBe('absolute');
    expect(cyd.style.color).toBe('var(--fgColor-onEmphasis)');
  });
});
