/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { SCROLLBAR_CLASS, scrollbarCss } from './scrollbar';

export type ScrollbarStylesProps = {
  /**
   * Every scrolling element of the page, `<html>` included: an application's
   * scrollbars, all of them. Without it, the elements with `SCROLLBAR_CLASS`.
   */
  global?: boolean;
  /** The elements to give the scrollbar instead (a selector list). */
  selector?: string;
};

/**
 * The discreet scrollbar as a `<style>` element, rendered where it stands
 * (a shadow root keeps it to itself): for the elements with
 * `SCROLLBAR_CLASS` by default, every element with `global`, or those a
 * `selector` matches. Rendering it twice is harmless.
 */
export function ScrollbarStyles({ global = false, selector }: ScrollbarStylesProps) {
  const target = selector ?? (global ? '*' : `.${SCROLLBAR_CLASS}`);
  return <style data-primer-addons-scrollbar={target}>{scrollbarCss(target)}</style>;
}

export default ScrollbarStyles;
