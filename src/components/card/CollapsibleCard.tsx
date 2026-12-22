/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * A card that folds: a header button with a chevron, and a body shown while
 * it is open.
 *
 * It is a `Card`, so its corner, hairline and surface are the theme's — a
 * theme with rounder corners (Metal) draws it rounder — and the header and
 * body sit inside that corner (`overflow: hidden`). The header is one
 * button: the chevron turns as it opens, `aria-expanded` says whether it is
 * open and `aria-controls` names the body. It is controlled (`open` and
 * `onToggle`) or keeps its own state (`defaultOpen`).
 *
 * - `title` — what the card is, in bold; `description` a muted line under it.
 * - `meta` — beside the title, muted (a count, an origin).
 * - `trailing` — the header's right end (counts, a bar, a label); it is
 *   inside the button, so it is for what reads at a glance, not for
 *   controls of its own.
 * - `disabled` — nothing to open (an empty group): the chevron fades and the
 *   header does nothing.
 *
 * @module CollapsibleCard
 */

import React, { useId, useState } from 'react';
import { Text } from '@primer/react';
import { ChevronRightIcon } from '@primer/octicons-react';
import { Box } from '../box/Box';
import { Card, type CardProps } from './Card';

export type CollapsibleCardProps = Omit<CardProps, 'title' | 'children'> & {
  title: React.ReactNode;
  /** A muted line under the title. */
  description?: React.ReactNode;
  /** Beside the title, muted. */
  meta?: React.ReactNode;
  /** The header's right end, for what reads at a glance. */
  trailing?: React.ReactNode;
  /** Open, when the host holds it. */
  open?: boolean;
  /** Open at first, when the card holds it. */
  defaultOpen?: boolean;
  /** The header was pressed: the open state it asks for. */
  onToggle?: (open: boolean) => void;
  /** Nothing to open: the header does nothing. */
  disabled?: boolean;
  /** The body's padding: `3` by default, `0` for a body that draws its own rows. */
  bodyPadding?: number;
  children?: React.ReactNode;
};

export const CollapsibleCard = ({
  title,
  description,
  meta,
  trailing,
  open,
  defaultOpen = false,
  onToggle,
  disabled = false,
  bodyPadding = 3,
  children,
  ...card
}: CollapsibleCardProps): React.JSX.Element => {
  const bodyId = useId();
  const [held, setHeld] = useState(defaultOpen);
  const shown = (open ?? held) && !disabled;
  const toggle = () => {
    if (disabled) {
      return;
    }
    const next = !(open ?? held);
    if (open === undefined) {
      setHeld(next);
    }
    onToggle?.(next);
  };
  return (
    <Card border shadow="none" p={0} overflow="hidden" data-collapsible-card={shown ? 'open' : 'closed'} {...card}>
      <Box
        as="button"
        type="button"
        onClick={toggle}
        aria-expanded={shown}
        aria-controls={bodyId}
        disabled={disabled}
        display="grid"
        gridTemplateColumns="auto minmax(0, 1fr) auto"
        alignItems="center"
        gap={3}
        width="100%"
        px={3}
        py={2}
        bg={shown ? 'canvas.subtle' : 'transparent'}
        sx={{
          border: 0,
          textAlign: 'left',
          cursor: disabled ? 'default' : 'pointer',
          color: 'fg.default',
          font: 'inherit',
          '&:hover:not(:disabled)': { bg: 'canvas.subtle' },
          '&:focus-visible': { outline: '2px solid', outlineColor: 'accent.fg', outlineOffset: '-2px' },
        }}
      >
        <Box
          as="span"
          color="fg.muted"
          display="inline-flex"
          sx={{
            transition: 'transform 120ms ease',
            transform: shown ? 'rotate(90deg)' : 'none',
            opacity: disabled ? 0.3 : 1,
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
        >
          <ChevronRightIcon aria-hidden />
        </Box>
        <Box as="span" minWidth={0}>
          <Text sx={{ fontSize: 1, fontWeight: 'semibold', display: 'block' }}>
            {title}
            {meta !== undefined && meta !== null ? (
              <Text sx={{ color: 'fg.muted', fontWeight: 'normal', ml: 2, fontSize: 0 }}>{meta}</Text>
            ) : null}
          </Text>
          {description ? <Text sx={{ fontSize: 0, color: 'fg.muted', display: 'block' }}>{description}</Text> : null}
        </Box>
        <Box as="span" display="flex" alignItems="center" gap={3} justifyContent="end" flexWrap="wrap">
          {trailing}
        </Box>
      </Box>
      {shown ? (
        <Box id={bodyId} p={bodyPadding} borderTopWidth={1} borderTopStyle="solid" borderTopColor="border.muted">
          {children}
        </Box>
      ) : null}
    </Card>
  );
};

export default CollapsibleCard;
