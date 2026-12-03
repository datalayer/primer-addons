/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Center`: a column no wider than a measure, in the middle of what holds
 * it. The gutter is kept outside the measure (`content-box`), so the column
 * is as wide as asked on a wide screen and never touches the edge of a
 * narrow one.
 */

import { forwardRef } from 'react';
import { Box, type BoxStyleProps } from '../box/Box';
import type { LayoutBoxProps } from './layoutProps';

export type CenterProps = LayoutBoxProps<'maxWidth'> & {
  /** The widest the column gets: one of Primer's sizes (`small` 544px, `medium` 768px, `large` 1012px, `xlarge` 1280px), pixels or CSS. `large` by default. */
  maxWidth?: BoxStyleProps['maxWidth'];
  /** The space kept on both sides: an index of the space scale or CSS. None by default. */
  gutter?: BoxStyleProps['paddingInline'];
  /** Also centre the children, each at its own width, and their text. */
  intrinsic?: boolean;
};

export const Center = forwardRef<HTMLElement, CenterProps>(function Center(
  { maxWidth = 'large', gutter, intrinsic, ...rest },
  ref,
) {
  return (
    <Box
      ref={ref}
      boxSizing="content-box"
      maxWidth={maxWidth}
      mx="auto"
      paddingInline={gutter}
      {...(intrinsic ? { display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' } : {})}
      {...rest}
    />
  );
});
