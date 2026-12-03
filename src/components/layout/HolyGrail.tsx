/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `HolyGrail`: a header, a footer, and between them the content with a
 * side on its left, its right or both. The content takes the height the
 * others leave, so the footer is at the bottom of a short page. When what
 * holds it is narrower than `collapseBelow` (a container query: the
 * holder's width, not the screen's) everything is one column — header, left,
 * content, right, footer — which is also the order in the page, so the
 * keyboard and a screen reader meet them in that order at any width.
 */

import { forwardRef, type ElementType, type ReactNode } from 'react';
import { Box } from '../box/Box';
import { cssLength, type LayoutBoxProps, type LayoutGap, type LayoutLength } from './layoutProps';

export type HolyGrailProps = LayoutBoxProps<'gap' | 'left' | 'right'> & {
  header?: ReactNode;
  footer?: ReactNode;
  /** The side before the content. */
  left?: ReactNode;
  /** The side after the content. */
  right?: ReactNode;
  /** The left side's width beside the content: 240px by default. */
  leftWidth?: LayoutLength;
  /** The right side's width beside the content: 240px by default. */
  rightWidth?: LayoutLength;
  /** The holder's width under which everything is one column: 768px by default. */
  collapseBelow?: LayoutLength;
  /** The space between two areas: `3` (16px) by default. */
  gap?: LayoutGap;
  /** Render the areas as `header`, `aside`, `main` and `footer` rather than `div`s: for the layout of a whole page. */
  landmarks?: boolean;
};

/** The grid of the wide layout: its columns and its areas, for the sides that are given. */
export function holyGrailTemplate(parts: {
  header: boolean;
  footer: boolean;
  left: boolean;
  right: boolean;
  leftWidth: LayoutLength;
  rightWidth: LayoutLength;
}): { columns: string; areas: string; rows: string; stackedAreas: string; stackedRows: string } {
  const middle = [parts.left && 'left', 'main', parts.right && 'right'].filter(Boolean) as string[];
  const across = (name: string) => `"${middle.map(() => name).join(' ')}"`;
  const columns = [parts.left && cssLength(parts.leftWidth), 'minmax(0, 1fr)', parts.right && cssLength(parts.rightWidth)]
    .filter(Boolean)
    .join(' ');
  const areas = [parts.header && across('header'), `"${middle.join(' ')}"`, parts.footer && across('footer')].filter(Boolean).join(' ');
  const rows = [parts.header && 'auto', '1fr', parts.footer && 'auto'].filter(Boolean).join(' ');
  const stacked = [parts.header && 'header', ...middle, parts.footer && 'footer'].filter(Boolean) as string[];
  return {
    columns,
    areas,
    rows,
    stackedAreas: stacked.map(name => `"${name}"`).join(' '),
    stackedRows: stacked.map(name => (name === 'main' ? '1fr' : 'auto')).join(' '),
  };
}

export const HolyGrail = forwardRef<HTMLElement, HolyGrailProps>(function HolyGrail(
  { header, footer, left, right, leftWidth = 240, rightWidth = 240, collapseBelow = 768, gap = 3, landmarks, children, ...rest },
  ref,
) {
  const has = (node: ReactNode) => node !== undefined && node !== null && node !== false;
  const template = holyGrailTemplate({ header: has(header), footer: has(footer), left: has(left), right: has(right), leftWidth, rightWidth });
  const area = (name: string, element: ElementType, node: ReactNode) => (
    <Box as={landmarks ? element : 'div'} data-layout-part={name} gridArea={name} minWidth={0}>
      {node}
    </Box>
  );
  return (
    // The holder the query reads; the grid is inside it, since an element cannot query itself.
    <Box ref={ref} display="flex" flexDirection="column" {...rest} sx={{ containerType: 'inline-size', ...rest.sx }}>
      <Box
        display="grid"
        flexGrow={1}
        gap={gap}
        gridTemplateColumns="minmax(0, 1fr)"
        sx={{
          gridTemplateAreas: template.stackedAreas,
          gridTemplateRows: template.stackedRows,
          [`@container (min-width: ${cssLength(collapseBelow)})`]: {
            gridTemplateColumns: template.columns,
            gridTemplateAreas: template.areas,
            gridTemplateRows: template.rows,
          },
        }}
      >
        {has(header) && area('header', 'header', header)}
        {has(left) && area('left', 'aside', left)}
        {area('main', 'main', children)}
        {has(right) && area('right', 'aside', right)}
        {has(footer) && area('footer', 'footer', footer)}
      </Box>
    </Box>
  );
});
