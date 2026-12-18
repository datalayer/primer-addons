/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `@datalayer/primer-scrollbar` — the discreet scrollbar, as a reactor plugin.
 *
 * The scrollbar of `ScrollArea` and `ScrollbarStyles` (thin, a rounded thumb
 * in the theme's border color, no track), given to a whole application: a
 * host lists the plugin and every scrolling element of the page wears it,
 * `<html>` included. Switched off (the plugins manager does it), the
 * browser's own scrollbars are back.
 *
 * `selector` narrows it to the elements a selector list matches;
 * `global: false` to the elements with `SCROLLBAR_CLASS` alone.
 *
 * @module reactor/ScrollbarPlugin
 */

import { definePlugin } from "@datalayer/reactor";
import {
  SCROLLBAR_CLASS,
  scrollbarCss,
} from "../components/scroll-area/scrollbar";

export const SCROLLBAR_PLUGIN_NAME = "@datalayer/primer-scrollbar";

/** The attribute of the `<style>` element the plugin adds to the page's head. */
export const SCROLLBAR_PLUGIN_STYLE_ATTRIBUTE = "data-primer-scrollbar-plugin";

export type ScrollbarPluginConfig = {
  /**
   * Every scrolling element of the page, `<html>` included. Off, the
   * elements with `SCROLLBAR_CLASS` alone.
   */
  global: boolean;
  /** The elements to give the scrollbar instead (a selector list); empty for none of its own. */
  selector: string;
};

export const ScrollbarPlugin = definePlugin<ScrollbarPluginConfig>({
  name: SCROLLBAR_PLUGIN_NAME,
  displayName: "Scrollbar",
  description:
    "A discreet scrollbar, thin and in the theme’s colors, on everything that scrolls.",
  octicon: "unfold",
  emoji: "\u{2195}\u{FE0F}",
  config: {
    global: true,
    selector: "",
  },
  register: (ctx) => {
    // No page to style on a server.
    if (typeof document === "undefined") {
      return;
    }
    const { global, selector } = ctx.config;
    const target = selector || (global ? "*" : `.${SCROLLBAR_CLASS}`);
    const style = document.createElement("style");
    style.setAttribute(SCROLLBAR_PLUGIN_STYLE_ATTRIBUTE, target);
    style.textContent = scrollbarCss(target);
    document.head.appendChild(style);
    // Unregistered (switched off): the browser's own scrollbars again.
    return () => {
      style.remove();
    };
  },
});

export default ScrollbarPlugin;
