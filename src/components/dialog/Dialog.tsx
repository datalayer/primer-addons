/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Dialog`: a modal panel over the page, on a backdrop that is either
 * `frosted` (the page under it blurred and dimmed, the default) or `dim`
 * (only dimmed).
 *
 * A modal in full: `role="dialog"` and `aria-modal`, named by the caller
 * (`aria-labelledby` or `aria-label`); the focus put inside when it opens
 * (`initialFocus`, else the first focusable, else the panel), kept inside
 * while it is open (Tab and Shift+Tab wrap) and given back when it closes
 * (`restoreFocus`); closed by Escape and by a press on the backdrop; the page
 * under it holds still. Its keys are its own: from a portal they would still
 * bubble, through React, to whatever the dialog is written in.
 *
 * Drawn from a portal: into `container` when given, else the element on full
 * screen, else the theme provider's element (`useThemedPortalTarget`, inside
 * the theme's custom properties and out of any ancestor with a transform).
 * Theme tokens only, in every colour mode; it rises and the backdrop fades in,
 * with no motion under `prefers-reduced-motion`; on a phone its padding and
 * corner are smaller.
 *
 * `keepMounted` leaves it in the page while closed, hidden, so that a
 * launcher's `aria-controls` can name it.
 *
 * @module components/dialog/Dialog
 */

import {
  useEffect,
  useRef,
  type HTMLAttributes,
  type JSX,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useThemedPortalTarget } from "../hover-card/useThemedPortalTarget";

/** What is under the dialog: the page blurred and dimmed, or only dimmed. */
export type DialogBackdrop = "frosted" | "dim";

/** The focusable elements of the dialog, in their order: what Tab walks. */
export const DIALOG_FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Where Tab goes from `at` among `count` focusables, wrapping at both ends. */
export const dialogTrappedIndex = (
  at: number,
  count: number,
  back: boolean,
): number =>
  back ? (at <= 0 ? count - 1 : at - 1) : at >= count - 1 ? 0 : at + 1;

/** Any `data-*` attribute, for the backdrop. */
type DataAttributes = { [name: `data-${string}`]: string | undefined };

export const DIALOG_CSS = `
.dla-dialog-backdrop[hidden] { display: none; }
.dla-dialog-backdrop { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 16px; background: color-mix(in srgb, var(--bgColor-emphasis) 38%, transparent); animation: dla-dialog-fade 180ms ease-out; }
.dla-dialog-backdrop[data-backdrop="frosted"] { backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); }
@keyframes dla-dialog-fade { from { opacity: 0; } to { opacity: 1; } }
.dla-dialog { box-sizing: border-box; position: relative; max-width: 100%; max-height: calc(100vh - 32px); overflow: auto; padding: 24px; border-radius: 24px; border: 1px solid var(--borderColor-default); background: var(--overlay-bgColor, var(--bgColor-default)); box-shadow: var(--shadow-floating-xlarge); text-align: left; animation: dla-dialog-rise 240ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.dla-dialog[data-padding="none"] { padding: 0; }
.dla-dialog:focus { outline: none; }
@keyframes dla-dialog-rise { from { opacity: 0; transform: translateY(16px) scale(0.98); } to { opacity: 1; transform: none; } }
@media (max-width: 639px) {
  .dla-dialog { padding: 16px; border-radius: 20px; }
  .dla-dialog[data-padding="none"] { padding: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .dla-dialog-backdrop, .dla-dialog { animation: none; }
}
`;

export type DialogProps = Omit<HTMLAttributes<HTMLDivElement>, "role"> & {
  /** Whether it is open. */
  open: boolean;
  /** Called on Escape and on a press on the backdrop. */
  onClose: () => void;
  /** The page under it blurred and dimmed (`frosted`, the default), or only dimmed. */
  backdrop?: DialogBackdrop;
  /** The panel's width, a CSS length; never wider than the screen. `min(640px, 100%)` by default. */
  width?: string;
  /** The panel's padding: 24px (16px on a phone), or none, for a picture that runs to its edges. */
  padding?: "normal" | "none";
  /** Where the focus goes when it opens: the first focusable by default. */
  initialFocus?: () => HTMLElement | null | undefined;
  /** Give the focus back, when it closes, to what had it before it opened. True by default. */
  restoreFocus?: boolean;
  /** Stay in the page while closed, hidden. */
  keepMounted?: boolean;
  /** Where to draw it; see the module's notes for the default. */
  container?: HTMLElement | null;
  /** Attributes for the backdrop element (a test id, a class). */
  backdropProps?: HTMLAttributes<HTMLDivElement> & DataAttributes;
  children?: ReactNode;
};

export function Dialog({
  open,
  onClose,
  backdrop = "frosted",
  width = "min(640px, 100%)",
  padding = "normal",
  initialFocus,
  restoreFocus = true,
  keepMounted = false,
  container,
  backdropProps,
  className,
  style,
  onKeyDown,
  children,
  ...panelProps
}: DialogProps): JSX.Element | null {
  const panel = useRef<HTMLDivElement>(null);
  const { marker, target } = useThemedPortalTarget();
  const latest = useRef({ initialFocus, restoreFocus });
  latest.current = { initialFocus, restoreFocus };

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const before = document.activeElement as HTMLElement | null;
    const focus =
      latest.current.initialFocus?.() ??
      panel.current?.querySelector<HTMLElement>(DIALOG_FOCUSABLE) ??
      panel.current;
    focus?.focus();
    // The page under the dialog holds still.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      if (latest.current.restoreFocus && before?.isConnected) {
        before.focus();
      }
    };
  }, [open]);

  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Modal: its keys are its own.
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "Tab") {
      const focusables = Array.from(
        panel.current?.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE) ?? [],
      );
      event.preventDefault();
      if (focusables.length === 0) {
        return;
      }
      const at = focusables.indexOf(document.activeElement as HTMLElement);
      focusables[dialogTrappedIndex(at, focusables.length, event.shiftKey)].focus();
      return;
    }
    onKeyDown?.(event);
  };

  const host =
    container ??
    (open ? (document.fullscreenElement as HTMLElement | null) : null) ??
    target;
  if (!open && !keepMounted) {
    return container ? null : marker;
  }
  const { onMouseDown, className: backdropClassName, ...restBackdrop } =
    backdropProps ?? {};
  const drawn = (
    <div
      {...restBackdrop}
      hidden={!open}
      className={["dla-dialog-backdrop", backdropClassName]
        .filter(Boolean)
        .join(" ")}
      data-backdrop={backdrop}
      onMouseDown={event => {
        onMouseDown?.(event);
        // A press outside the panel closes it.
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <style>{DIALOG_CSS}</style>
      <div
        tabIndex={-1}
        {...panelProps}
        ref={panel}
        role="dialog"
        aria-modal="true"
        className={["dla-dialog", className].filter(Boolean).join(" ")}
        data-padding={padding}
        style={{ width, ...style }}
        onKeyDown={keyDown}
      >
        {children}
      </div>
    </div>
  );
  return (
    <>
      {container ? null : marker}
      {host ? createPortal(drawn, host) : null}
    </>
  );
}

export default Dialog;
