/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Notice`: standing information in a page — a title, a sentence under it, in
 * a tone.
 *
 * It is a `Card`, so its ground, hairline and corner are the theme's in
 * light and dark: nothing is drawn by hand. Where `CloseableFlash` is
 * Primer's `Flash` for a message that passes (something was saved, something
 * failed), a `Notice` stays in the page for as long as what it says is true:
 * "3 tools changed since approved", "nothing has been decided yet".
 *
 * - `tone` — `neutral`, `accent`, `success`, `attention` or `danger`;
 * - `appearance` — `wash` (by default) is the tone's own ground and
 *   hairline, `Card`'s tone variants; `edge` is the page's surface with the
 *   tone along its leading edge, for several notices side by side;
 * - `icon` — an octicon before the text, in the tone's colour;
 * - `title` and the children (the body) — either may be left out;
 * - `actions` — buttons or links, after the text;
 * - `onClick` — the icon and the text are one button (a notice that opens
 *   what settles it); the actions and the dismiss button stay outside it;
 * - `onDismiss` — a cross that takes the notice away, then tells the host.
 *
 * It says nothing to assistive technology by itself: a host that shows one
 * as an answer to something the reader just did sets `role="status"` or
 * `role="alert"`. Every other prop is `Card`'s (`as="li"` in a list, `sx`).
 *
 * @module components/card/Notice
 */

import React, { useState } from "react";
import { XIcon } from "@primer/octicons-react";
import { Box, type BoxColorToken } from "../box/Box";
import { Card, type CardProps, type CardVariant } from "./Card";

/** What a notice is about: its colour. */
export type NoticeTone = 'neutral' | 'accent' | 'success' | 'attention' | 'danger';

/** How the tone is drawn: the whole ground, or the leading edge only. */
export type NoticeAppearance = 'wash' | 'edge';

export type NoticeProps = Omit<CardProps, 'title' | 'variant' | 'surface' | 'interactive' | 'selected' | 'accent' | 'hoverEffect' | 'onClick'> & {
  /** `neutral` by default. */
  tone?: NoticeTone;
  /** `wash` by default; see {@link NoticeAppearance}. */
  appearance?: NoticeAppearance;
  /** What it is about, in a few words. */
  title?: React.ReactNode;
  /** An octicon, or any component that takes `size`, before the text. */
  icon?: React.ElementType;
  /** Buttons or links, after the text. */
  actions?: React.ReactNode;
  /** Makes the icon and the text one button. */
  onClick?: () => void;
  /** Shows a cross; the notice goes away, then this is called. */
  onDismiss?: () => void;
  /** The cross's name for assistive technology. `Dismiss` by default. */
  dismissLabel?: string;
  /** The body: a sentence or two under the title. */
  children?: React.ReactNode;
};

const TONES: Record<NoticeTone, { variant: CardVariant; fg: BoxColorToken; edge: BoxColorToken }> = {
  neutral: { variant: 'subtle', fg: 'fg.muted', edge: 'neutral.emphasis' },
  accent: { variant: 'accent', fg: 'accent.fg', edge: 'accent.emphasis' },
  success: { variant: 'success', fg: 'success.fg', edge: 'success.emphasis' },
  attention: { variant: 'attention', fg: 'attention.fg', edge: 'attention.emphasis' },
  danger: { variant: 'danger', fg: 'danger.fg', edge: 'danger.emphasis' },
};

/** The attribute a notice wears, with its tone: for a host's tests and styles. */
export const NOTICE_TONE_ATTRIBUTE = 'data-notice-tone';

export const Notice: React.FC<NoticeProps> = (props) => {
  const {
    tone = 'neutral', appearance = 'wash', title, icon: Icon, actions, onClick, onDismiss,
    dismissLabel = 'Dismiss', children, ...cardProps
  } = props;
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) {
    return null;
  }
  const look = TONES[tone];
  const hasBody = children !== undefined && children !== null && children !== false;
  const main = (
    <>
      {Icon ? (
        <Box color={look.fg} flexShrink={0} display="flex" alignItems="center" height={20} aria-hidden>
          <Icon size={16} />
        </Box>
      ) : null}
      <Box minWidth={0} flexGrow={1}>
        {title !== undefined && title !== null ? (
          <Box fontWeight="semibold" fontSize={1} lineHeight="20px" data-notice-title="">
            {title}
          </Box>
        ) : null}
        {hasBody ? (
          <Box fontSize={title ? 0 : 1} color={title ? 'fg.muted' : 'fg.default'} lineHeight={title ? '18px' : '20px'} data-notice-body="">
            {children}
          </Box>
        ) : null}
      </Box>
    </>
  );
  return (
    <Card
      variant={appearance === 'edge' ? 'default' : look.variant}
      border
      shadow="none"
      flexDirection="row"
      alignItems="flex-start"
      flexWrap="wrap"
      gap={2}
      px={3}
      py={2}
      {...(appearance === 'edge' ? { borderLeft: '3px solid', borderLeftColor: look.edge } : undefined)}
      {...{ [NOTICE_TONE_ATTRIBUTE]: tone }}
      {...cardProps}
    >
      {onClick ? (
        <Box
          as="button"
          type="button"
          onClick={onClick}
          display="flex"
          alignItems="flex-start"
          gap={2}
          flex="1 1 240px"
          minWidth={0}
          m={0}
          p={0}
          border="0"
          bg="transparent"
          color="fg.default"
          font="inherit"
          textAlign="left"
          cursor="pointer"
          borderRadius="control"
          focusVisible={{ outline: '2px solid', outlineColor: 'accent.emphasis', outlineOffset: '2px' }}
        >
          {main}
        </Box>
      ) : (
        <Box display="flex" alignItems="flex-start" gap={2} flex="1 1 240px" minWidth={0}>
          {main}
        </Box>
      )}
      {actions ? (
        <Box display="flex" alignItems="center" gap={2} flexShrink={0} data-notice-actions="">
          {actions}
        </Box>
      ) : null}
      {onDismiss ? (
        <Box
          as="button"
          type="button"
          aria-label={dismissLabel}
          title={dismissLabel}
          onClick={() => {
            setDismissed(true);
            onDismiss();
          }}
          display="grid"
          placeItems="center"
          flexShrink={0}
          width={24}
          height={24}
          my="-2px"
          mr={-1}
          p={0}
          border="0"
          bg="transparent"
          color="fg.muted"
          cursor="pointer"
          borderRadius="control"
          hover={{ bg: 'neutral.muted', color: 'fg.default' }}
          focusVisible={{ outline: '2px solid', outlineColor: 'accent.emphasis', outlineOffset: '1px' }}
        >
          <XIcon size={16} />
        </Box>
      ) : null}
    </Card>
  );
};
