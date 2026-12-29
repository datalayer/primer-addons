/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/** A main part that runs the current choice, a caret that opens the menu of choices. */

import { afterEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@primer/react';
import { CopyIcon, LinkIcon } from '@primer/octicons-react';
import { SplitButton, type SplitButtonOption } from '../SplitButton';

afterEach(cleanup);

// Primer's overlay asks for media queries, which jsdom does not answer.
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
  })) as unknown as typeof window.matchMedia;
}

const OPTIONS: SplitButtonOption[] = [
  { value: 'copy', label: 'Copy', icon: CopyIcon },
  { value: 'link', label: 'Copy link', icon: LinkIcon },
  { value: 'clear', label: 'Clear', action: true, variant: 'danger' },
];

const draw = (props: Partial<React.ComponentProps<typeof SplitButton>> = {}) =>
  render(
    <ThemeProvider>
      <SplitButton aria-label="Copy" menuLabel="Copy options" options={OPTIONS} {...props} />
    </ThemeProvider>,
  );

const caret = () => screen.getByRole('button', { name: 'Copy options' });

describe('SplitButton', () => {
  it('runs the current choice from the main part, the first by default', () => {
    const onRun = vi.fn();
    draw({ onRun });
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(onRun).toHaveBeenCalledWith('copy');
  });

  it('says on the caret that it opens a menu, and whether it is open', () => {
    draw();
    expect(caret().getAttribute('aria-haspopup')).toBe('true');
    expect(caret().getAttribute('aria-expanded')).not.toBe('true');
    fireEvent.click(caret());
    expect(caret().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('menu')).toBeTruthy();
  });

  it('makes a picked choice the current one: the main part says it and runs it', () => {
    const onRun = vi.fn();
    const onChange = vi.fn();
    draw({ onRun, onChange });
    fireEvent.click(caret());
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Copy link' }));
    expect(onChange).toHaveBeenCalledWith('link');
    const main = screen.getByRole('button', { name: 'Copy link' });
    fireEvent.click(main);
    expect(onRun).toHaveBeenCalledWith('link');
  });

  it('hands every picked choice to onPick, the current one included', () => {
    const onPick = vi.fn();
    const onChange = vi.fn();
    draw({ onPick, onChange });
    fireEvent.click(caret());
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Copy' }));
    expect(onPick).toHaveBeenLastCalledWith('copy');
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(caret());
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Copy link' }));
    expect(onPick).toHaveBeenLastCalledWith('link');
    expect(onChange).toHaveBeenCalledWith('link');
  });

  it('runs an action at once and keeps the current choice', () => {
    const onSelect = vi.fn();
    const onChange = vi.fn();
    draw({ onSelect, onChange });
    fireEvent.click(caret());
    fireEvent.click(screen.getByRole('menuitem', { name: 'Clear' }));
    expect(onSelect).toHaveBeenCalledWith('clear');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy();
  });

  it('opens from the keyboard and closes on Escape', async () => {
    draw();
    act(() => caret().focus());
    fireEvent.keyDown(caret(), { key: 'ArrowDown' });
    expect(screen.getByRole('menu')).toBeTruthy();
    await act(async () => {
      fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(caret().getAttribute('aria-expanded')).not.toBe('true');
  });

  it('is a toggle when pressed is given, and follows a held value', () => {
    draw({ value: 'link', pressed: true });
    const main = screen.getByRole('button', { name: 'Copy link' });
    expect(main.getAttribute('aria-pressed')).toBe('true');
  });
});
