/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The discreet scrollbar: narrow, a rounded thumb on a clear track, the
 * thumb plainer on hover. One look in every browser:
 *
 * - Chromium and Safari draw it from `::-webkit-scrollbar` (8px, the thumb
 *   inset 2px, so 4px seen). `scrollbar-width` and `scrollbar-color` are
 *   set back to `auto` there: Chromium 121 and later ignores
 *   `::-webkit-scrollbar` on an element where either is set, and
 *   `scrollbar-color` is inherited, from any ancestor (JupyterLab's theme).
 * - Firefox, which has no `::-webkit-scrollbar`, draws it from
 *   `scrollbar-width: thin` and `scrollbar-color`.
 *
 * The colours are the theme's, so they follow light and dark and every
 * theme: the thumb is `--borderColor-default`, `--fgColor-muted` on hover.
 * The fallbacks are for an element no theme provider covers (the page's
 * own scrollbar, on `<html>`). An element may set its own colours with
 * `--dla-scrollbar-thumb`, `--dla-scrollbar-thumb-hover` and
 * `--dla-scrollbar-track` (a grid painting its track as its headers).
 */

/** The class giving an element the scrollbar, once `ScrollbarStyles` is rendered. */
export const SCROLLBAR_CLASS = 'dla-scrollbar';

/** The scrollbar's thickness in Chromium and Safari, the thumb inset in it. */
export const SCROLLBAR_SIZE = '8px';
const THUMB_INSET = '2px';

const THUMB = 'var(--dla-scrollbar-thumb, var(--borderColor-default, rgba(127, 127, 127, 0.4)))';
const THUMB_HOVER = 'var(--dla-scrollbar-thumb-hover, var(--fgColor-muted, rgba(127, 127, 127, 0.7)))';
const TRACK = 'var(--dla-scrollbar-track, transparent)';

/** Matched by the browsers that draw `::-webkit-scrollbar` (Chromium, Safari). */
const WEBKIT = '@supports selector(::-webkit-scrollbar)';
/** Matched by the others (Firefox). */
const STANDARD = '@supports not selector(::-webkit-scrollbar)';

/**
 * The scrollbar as an `sx` fragment, for an element that scrolls: spread it
 * into the element's `sx` (a primer-addons `Box`). It sets no overflow.
 */
export const scrollbarSx = {
  [WEBKIT]: { scrollbarWidth: 'auto', scrollbarColor: 'auto' },
  [STANDARD]: { scrollbarWidth: 'thin', scrollbarColor: `${THUMB} ${TRACK}` },
  '&::-webkit-scrollbar': { width: SCROLLBAR_SIZE, height: SCROLLBAR_SIZE, background: 'transparent' },
  '&::-webkit-scrollbar-track': { background: TRACK },
  '&::-webkit-scrollbar-corner': { background: TRACK },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: THUMB,
    border: `${THUMB_INSET} solid transparent`,
    backgroundClip: 'padding-box',
    borderRadius: '999px',
  },
  '&::-webkit-scrollbar-thumb:hover': { backgroundColor: THUMB_HOVER },
} as const;

/** Unset as `Box` reads it: no declaration (`null`, `undefined`, `false`, `''`). */
const isSet = (value: unknown): boolean =>
  value !== null && value !== undefined && value !== false && value !== '';

/**
 * A `scrollbarWidth` or `scrollbarColor` of the element's own over a
 * branch's default: an unset value keeps the default, and so does an
 * unset base of a responsive array (its later values still apply).
 */
function over(own: unknown, fallback: string): unknown {
  if (Array.isArray(own)) {
    return isSet(own[0]) ? own : [fallback, ...own.slice(1)];
  }
  return isSet(own) ? own : fallback;
}

/**
 * `scrollbarSx` with an element's own `sx` over it. A `scrollbarWidth` or
 * `scrollbarColor` given in `sx` goes into both of the scrollbar's
 * `@supports` branches too: set at the element's top level only, the
 * branches, which come after it, would put the scrollbar's values back.
 * The element's own `@supports` blocks of the same conditions come last,
 * whole.
 */
export function withScrollbarSx<T extends object>(sx?: T): typeof scrollbarSx & T {
  const own = (sx ?? {}) as Record<string, unknown>;
  const branch = (condition: typeof WEBKIT | typeof STANDARD) => {
    const defaults = scrollbarSx[condition];
    return {
      ...defaults,
      scrollbarWidth: over(own.scrollbarWidth, defaults.scrollbarWidth),
      scrollbarColor: over(own.scrollbarColor, defaults.scrollbarColor),
      ...((own[condition] as object | undefined) ?? {}),
    };
  };
  return {
    ...scrollbarSx,
    ...(sx as T),
    [WEBKIT]: branch(WEBKIT),
    [STANDARD]: branch(STANDARD),
  } as typeof scrollbarSx & T;
}

/**
 * A selector list split at its top-level commas: not those in `:is(a, b)`
 * or `[a="b"]`, in quotes, escaped (`\,`) or in a comment (which is dropped).
 */
function selectorsOf(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let part = '';
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === '\\') {
      part += c + (selector[i + 1] ?? '');
      i++;
    } else if (quote) {
      part += c;
      if (c === quote) quote = '';
    } else if (c === '/' && selector[i + 1] === '*') {
      const end = selector.indexOf('*/', i + 2);
      i = end === -1 ? selector.length : end + 1;
      // A hex escape the comment ended (`\31/**/ .b`) is ended by a space
      // in its place, which CSS consumes: the whitespace after it stays.
      if (/(^|[^\\])(\\\\)*\\[0-9a-fA-F]{1,6}$/.test(part)) part += ' ';
    } else if (c === '"' || c === "'") {
      quote = c;
      part += c;
    } else if (c === ',' && depth === 0) {
      parts.push(part);
      part = '';
    } else {
      if (c === '(' || c === '[') depth++;
      else if ((c === ')' || c === ']') && depth > 0) depth--;
      part += c;
    }
  }
  parts.push(part);
  return parts.map(p => p.trim()).filter(Boolean);
}

/**
 * The scrollbar as a stylesheet, for the elements a selector matches (a
 * selector list too: each part gets it). `'*'` is every element of the page.
 */
export function scrollbarCss(selector: string = `.${SCROLLBAR_CLASS}`): string {
  const parts = selectorsOf(selector);
  const each = (pseudo: string) => parts.map(part => `${part}${pseudo}`).join(',');
  return [
    `${WEBKIT}{${each('')}{scrollbar-width:auto;scrollbar-color:auto}}`,
    `${STANDARD}{${each('')}{scrollbar-width:thin;scrollbar-color:${THUMB} ${TRACK}}}`,
    `${each('::-webkit-scrollbar')}{width:${SCROLLBAR_SIZE};height:${SCROLLBAR_SIZE};background:transparent}`,
    `${each('::-webkit-scrollbar-track')}{background:${TRACK}}`,
    `${each('::-webkit-scrollbar-corner')}{background:${TRACK}}`,
    `${each('::-webkit-scrollbar-thumb')}{background-color:${THUMB};border:${THUMB_INSET} solid transparent;background-clip:padding-box;border-radius:999px}`,
    `${each('::-webkit-scrollbar-thumb:hover')}{background-color:${THUMB_HOVER}}`,
  ].join('\n');
}
