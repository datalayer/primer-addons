/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest';
import { buildReactorFromPlugins, configurePlugin } from '@datalayer/reactor';
import {
  SCROLLBAR_PLUGIN_NAME,
  SCROLLBAR_PLUGIN_STYLE_ATTRIBUTE,
  ScrollbarPlugin,
} from '../ScrollbarPlugin';
import { SCROLLBAR_CLASS, scrollbarCss } from '../../components/scroll-area/scrollbar';

const styles = () =>
  [...document.head.querySelectorAll(`style[${SCROLLBAR_PLUGIN_STYLE_ATTRIBUTE}]`)] as HTMLStyleElement[];

describe('the scrollbar plugin', () => {
  afterEach(() => {
    styles().forEach(style => style.remove());
  });

  it('gives every scrolling element of the page the discreet scrollbar', () => {
    buildReactorFromPlugins([ScrollbarPlugin]).start();
    expect(styles()).toHaveLength(1);
    expect(styles()[0].getAttribute(SCROLLBAR_PLUGIN_STYLE_ATTRIBUTE)).toBe('*');
    expect(styles()[0].textContent).toBe(scrollbarCss('*'));
  });

  it('gives the browser’s own back when it is switched off, and its own again when switched on', () => {
    const reactor = buildReactorFromPlugins([ScrollbarPlugin]);
    reactor.start();
    reactor.disable(SCROLLBAR_PLUGIN_NAME);
    expect(styles()).toHaveLength(0);
    reactor.enable(SCROLLBAR_PLUGIN_NAME);
    expect(styles()).toHaveLength(1);
  });

  it('is narrowed by its configuration: a selector, or the scrollbar’s class alone', () => {
    buildReactorFromPlugins([configurePlugin(ScrollbarPlugin, { selector: '.pane, main' })]).start();
    expect(styles()[0].textContent).toBe(scrollbarCss('.pane, main'));
    styles().forEach(style => style.remove());
    buildReactorFromPlugins([configurePlugin(ScrollbarPlugin, { global: false })]).start();
    expect(styles()[0].getAttribute(SCROLLBAR_PLUGIN_STYLE_ATTRIBUTE)).toBe(`.${SCROLLBAR_CLASS}`);
  });
});
