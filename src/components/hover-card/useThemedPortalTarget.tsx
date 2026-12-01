/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * Where a hover card's layers are put: into the element of the nearest
 * `DatalayerThemeProvider`, the one carrying its theme's custom properties,
 * else the body.
 *
 * A layer has to leave the tree it is written in — a grid clips, a marquee
 * clips, and `position: fixed` fixes to any ancestor with a `transform` — yet
 * keep the theme: its colours, its buttons and labels are the theme's custom
 * properties, declared on the provider's element and not on the body. The
 * provider's element is high in the page, under no card and no animation, so
 * it gives both.
 *
 * @module components/hover-card/useThemedPortalTarget
 */

import type { JSX } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { THEME_SCOPE_ATTRIBUTE } from "../../utils/Portals";

/** A marker to render in place, and the element to portal into once it is known. */
export function useThemedPortalTarget(): {
  marker: JSX.Element;
  target: HTMLElement | null;
} {
  const ref = useRef<HTMLSpanElement>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const themed = ref.current?.closest<HTMLElement>(
      `[${THEME_SCOPE_ATTRIBUTE}]`,
    );
    setTarget(themed ?? document.body);
  }, []);
  return { marker: <span ref={ref} hidden aria-hidden="true" />, target };
}
