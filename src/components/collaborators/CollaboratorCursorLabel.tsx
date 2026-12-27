/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `CollaboratorCursorLabel`: a collaborator's name on a flag of their colour.
 *
 * It draws the flag and nothing else: the editor that owns the remote cursor
 * or the selected cell positions it (through `style` or `className`). It
 * takes no pointer events, so it never sits between the reader and the text
 * under it.
 *
 * @module components/collaborators/CollaboratorCursorLabel
 */

import { memo, type CSSProperties, type JSX } from 'react';
import { Box } from '../box/Box';
import { isColor, readableOn, toRgb } from '../color-picker/ColorPicker';

export type CollaboratorCursorLabelProps = {
  /** The collaborator's name. */
  name: string;
  /** Their colour: the flag's ground. */
  color: string;
  className?: string;
  /** Where the editor puts it; merged over the flag's own colours. */
  style?: CSSProperties;
};

/**
 * The text colour for a ground: black or white for a colour that can be
 * read here (hex, rgb), the theme's on-emphasis colour for anything else,
 * such as a CSS variable.
 */
export const collaboratorTextColor = (color: string): string =>
  isColor(color) ? readableOn(toRgb(color)) : 'var(--fgColor-onEmphasis)';

export const CollaboratorCursorLabel = memo(function CollaboratorCursorLabel({
  name,
  color,
  className,
  style,
}: CollaboratorCursorLabelProps): JSX.Element {
  return (
    <Box
      as="span"
      className={className}
      data-collaborator-cursor-label=""
      display="inline-block"
      maxWidth={160}
      px={1}
      overflow="hidden"
      fontSize="11px"
      fontWeight="semibold"
      lineHeight="16px"
      whiteSpace="nowrap"
      textOverflow="ellipsis"
      userSelect="none"
      pointerEvents="none"
      style={{
        backgroundColor: color,
        color: collaboratorTextColor(color),
        // A flag: square where it meets the cursor, at its bottom left.
        borderRadius: '3px 3px 3px 0',
        ...style,
      }}
    >
      {name}
    </Box>
  );
});
