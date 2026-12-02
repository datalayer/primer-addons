/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/**
 * The dialog: a modal named by its caller, on a frosted (or dim) backdrop,
 * the focus inside while it is open and given back when it closes, closed by
 * Escape and by a press on the backdrop, its keys its own, the page under it
 * still; hidden but in the page while closed when asked to stay.
 */

import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DIALOG_CSS, Dialog, dialogTrappedIndex, type DialogProps } from '../Dialog';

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
  document.body.style.overflow = '';
});

const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null;
const backdrop = () => document.querySelector('.dla-dialog-backdrop') as HTMLElement | null;
const key = (target: Element, name: string, shiftKey = false) =>
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true }));
  });

function Harness(props: Partial<DialogProps> & { onOuterKey?: () => void }) {
  const [open, setOpen] = useState(false);
  const { onOuterKey, ...rest } = props;
  return (
    <div onKeyDown={onOuterKey}>
      <button type="button" data-test="launcher" onClick={() => setOpen(true)}>
        Open
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        aria-label="A picture"
        container={document.body}
        {...rest}
      >
        <button type="button" data-test="first">First</button>
        <button type="button" data-test="last">Last</button>
      </Dialog>
    </div>
  );
}

const launcher = () => document.querySelector('[data-test="launcher"]') as HTMLButtonElement;
const open = () =>
  act(() => {
    launcher().focus();
    launcher().click();
  });

describe('Dialog', () => {
  it('is a modal on a frosted backdrop, named by its caller, the focus on its first control, the page still', () => {
    act(() => root.render(<Harness />));
    expect(dialog()).toBeNull();
    open();
    expect(dialog()!.getAttribute('aria-modal')).toBe('true');
    expect(dialog()!.getAttribute('aria-label')).toBe('A picture');
    expect(backdrop()!.getAttribute('data-backdrop')).toBe('frosted');
    expect(document.activeElement?.getAttribute('data-test')).toBe('first');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('closes on Escape and on a press on the backdrop, not inside, the focus back where it was', () => {
    act(() => root.render(<Harness />));
    open();
    key(document.activeElement!, 'Escape');
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(launcher());
    expect(document.body.style.overflow).toBe('');
    open();
    act(() => {
      dialog()!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    expect(dialog()).not.toBeNull();
    act(() => {
      backdrop()!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    expect(dialog()).toBeNull();
  });

  it('keeps the focus inside: Tab wraps, and its keys stay its own', () => {
    const outer = vi.fn();
    const inner = vi.fn();
    act(() => root.render(<Harness onOuterKey={outer} onKeyDown={inner} />));
    open();
    key(document.activeElement!, 'Tab');
    expect(document.activeElement?.getAttribute('data-test')).toBe('last');
    key(document.activeElement!, 'Tab');
    expect(document.activeElement?.getAttribute('data-test')).toBe('first');
    key(document.activeElement!, 'Tab', true);
    expect(document.activeElement?.getAttribute('data-test')).toBe('last');
    key(document.activeElement!, 'ArrowDown');
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
    expect(dialogTrappedIndex(-1, 3, false)).toBe(0);
    expect(dialogTrappedIndex(0, 3, true)).toBe(2);
  });

  it('stays in the page hidden while closed when asked, a dim backdrop on request, focus where it is asked', () => {
    act(() =>
      root.render(
        <Harness
          keepMounted
          backdrop="dim"
          restoreFocus={false}
          initialFocus={() => document.querySelector<HTMLElement>('[data-test="last"]')}
          backdropProps={{ 'data-test': 'veil' }}
        />,
      ),
    );
    expect(dialog()!.closest('[hidden]')).not.toBeNull();
    open();
    expect(dialog()!.closest('[hidden]')).toBeNull();
    expect(backdrop()!.getAttribute('data-backdrop')).toBe('dim');
    expect(backdrop()!.getAttribute('data-test')).toBe('veil');
    expect(document.activeElement?.getAttribute('data-test')).toBe('last');
  });

  it('is drawn in theme tokens, blurred only when frosted, with no motion under reduced motion', () => {
    expect(DIALOG_CSS).toContain('[data-backdrop="frosted"] { backdrop-filter: blur(6px);');
    expect(DIALOG_CSS).toContain('color-mix(in srgb, var(--bgColor-emphasis) 38%, transparent)');
    expect(DIALOG_CSS).toContain('@media (prefers-reduced-motion: reduce)');
    expect(DIALOG_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
});
