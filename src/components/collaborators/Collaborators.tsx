/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * `Collaborators`: who is present in a shared artifact — a document, a deck,
 * a spreadsheet, a notebook — as a stack of overlapping avatars.
 *
 * It knows nothing about how presence is carried: the caller maps whatever
 * its sync layer reports to a list of {@link Collaborator} and hands it over.
 *
 * - Each avatar is ringed in the collaborator's colour (the one their cursor
 *   and selection wear; `collaboratorColor` gives one per person).
 * - A collaborator whose `focused` is `false` is dimmed: present, but not
 *   looking at the artifact.
 * - Resting the pointer on an avatar, or reaching it with the keyboard,
 *   shows a card with the name and `detail` — where they are ("Slide 3",
 *   "Sheet1!B2:C4", "Cell 5").
 * - Past `max`, a "+N" chip opens the list of the rest.
 * - With `onSelect`, avatars are buttons: the way to jump to where a
 *   collaborator is.
 *
 * Presence ticks often, so it is built not to redraw for nothing:
 *
 * - the stack is memoized on the *content* of the list, so a tick that
 *   brings a new array with the same people in the same state redraws
 *   nothing;
 * - each avatar is memoized on its own fields, so one person moving redraws
 *   one avatar;
 * - the order is by id, so nobody jumps when somebody else joins or moves;
 * - `onSelect` may be a new function on every render: the latest one is
 *   called, and its identity redraws nothing.
 *
 * @module components/collaborators/Collaborators
 */

import { memo, useCallback, useMemo, useRef, useState, type FocusEvent, type JSX } from 'react';
import { AnchoredOverlay } from '@primer/react';
import { Box } from '../box/Box';
import { Card } from '../card/Card';
import { AvatarSkeleton } from '../display/AvatarSkeleton';
import { EntityAvatar } from '../entity-avatar/EntityAvatar';
import { HoverCardAnchor } from '../hover-card/HoverCardAnchor';
import { HoverCardLayer } from '../hover-card/HoverCardLayer';
import { useHoverCard, type HoverCardRect, type HoverCardState } from '../hover-card/useHoverCard';
import { usePrefersReducedMotion } from '../hover-card/usePrefersReducedMotion';

export type Collaborator = {
  /** What identifies them in the room; the stack is ordered by it. */
  id: string;
  name: string;
  /** Their colour: any CSS colour. */
  color: string;
  avatarUrl?: string;
  /** Whether they are looking at the artifact; `false` dims them. */
  focused?: boolean;
  /** Where they are: "Slide 3", "Sheet1!B2:C4", "Cell 5". */
  detail?: string;
};

export type CollaboratorsProps = {
  collaborators: Collaborator[];
  /** How many avatars are drawn before the "+N" chip. 5 by default. */
  max?: number;
  /** An avatar's edge, in pixels. 24 by default. */
  size?: number;
  /** Presence is not known yet: placeholders while the list is empty. */
  loading?: boolean;
  /** Makes avatars buttons; called with the collaborator pressed. */
  onSelect?: (collaborator: Collaborator) => void;
  /** What the list is called, for assistive technology. "Collaborators" by default. */
  'aria-label'?: string;
};

/** The colour ring's width, and the gap that parts it from its neighbour. */
const RING = 2;
const GAP = 1;
/** How far under an avatar its card sits. */
const CARD_OFFSET = 8;
/** The card's height, fixed so it can be placed before it is measured. */
const CARD_HEIGHT = { name: 32, detail: 50 };
/** A presence card is a glance: it comes and goes faster than a shelf's card. */
const CARD_TIMING = { openDelayMs: 200, closeDelayMs: 120, motionMs: 120 };
/** How many placeholders stand for a list that is not known yet. */
const SKELETONS = 3;

const ring = (color: string): string =>
  `0 0 0 ${RING}px ${color}, 0 0 0 ${RING + GAP}px var(--bgColor-default)`;

const rectOf = (element: Element): HoverCardRect => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

/** What an avatar is called: the name, where they are, and that they are away. */
const labelOf = (name: string, detail: string | undefined, dimmed: boolean): string =>
  [name, detail, dimmed ? 'away' : undefined].filter(Boolean).join(', ');

/** Whether two lists say the same thing, whatever arrays and objects carry it. */
const sameCollaborators = (a: Collaborator[], b: Collaborator[]): boolean => {
  if (a === b) {
    return true;
  }
  if (a.length !== b.length) {
    return false;
  }
  for (let index = 0; index < a.length; index += 1) {
    const one = a[index];
    const other = b[index];
    if (
      one !== other &&
      (one.id !== other.id ||
        one.name !== other.name ||
        one.color !== other.color ||
        one.avatarUrl !== other.avatarUrl ||
        one.focused !== other.focused ||
        one.detail !== other.detail)
    ) {
      return false;
    }
  }
  return true;
};

/**
 * By id, by code unit rather than by locale: every browser in the room
 * gets the same order. A person present twice (two tabs) is drawn once.
 */
const ordered = (collaborators: Collaborator[]): Collaborator[] =>
  [...collaborators]
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .filter((collaborator, index, all) => index === 0 || all[index - 1].id !== collaborator.id);

type FaceProps = {
  name: string;
  color: string;
  avatarUrl?: string;
  size: number;
};

/** The ringed avatar, hidden from assistive technology: its wrapper names it. */
const Face = ({ name, color, avatarUrl, size }: FaceProps): JSX.Element => (
  <EntityAvatar
    aria-hidden="true"
    name={name}
    src={avatarUrl}
    size={size}
    tone="neutral"
    style={{ boxShadow: ring(color) }}
  />
);

type AvatarProps = FaceProps & {
  id: string;
  detail?: string;
  dimmed: boolean;
  overlap: number;
  /** The hover machine, behind an identity that never changes. */
  anchor: HoverCardState<HoverCardRect>;
  onSelectId?: (id: string) => void;
};

const CollaboratorAvatar = memo(function CollaboratorAvatar({
  id,
  name,
  color,
  avatarUrl,
  detail,
  dimmed,
  size,
  overlap,
  anchor,
  onSelectId,
}: AvatarProps): JSX.Element {
  const label = labelOf(name, detail, dimmed);
  return (
    <HoverCardAnchor
      as="li"
      state={anchor}
      itemKey={id}
      data-collaborator={id}
      data-dimmed={dimmed ? '' : undefined}
      display="flex"
      position="relative"
      marginLeft={`-${overlap}px`}
      hover={{ zIndex: 1 }}
      focusWithin={{ zIndex: 1 }}
      onFocus={(event: FocusEvent<HTMLElement>) => anchor.open(id, rectOf(event.currentTarget))}
      onBlur={anchor.scheduleClose}
    >
      <Box
        as={onSelectId ? 'button' : 'span'}
        {...(onSelectId
          ? { type: 'button', onClick: () => onSelectId(id) }
          : { role: 'img', tabIndex: 0 })}
        aria-label={label}
        display="flex"
        p={0}
        border="0"
        bg="transparent"
        borderRadius="50%"
        cursor={onSelectId ? 'pointer' : 'default'}
        opacity={dimmed ? 0.5 : 1}
        hover={{ opacity: 1 }}
        focusVisible={{
          opacity: 1,
          outline: '2px solid',
          outlineColor: 'accent.fg',
          outlineOffset: `${RING + GAP + 1}px`,
        }}
      >
        <Face name={name} color={color} avatarUrl={avatarUrl} size={size} />
      </Box>
    </HoverCardAnchor>
  );
});

type RowProps = FaceProps & {
  id: string;
  detail?: string;
  dimmed: boolean;
  onSelectId?: (id: string) => void;
};

/** One of the rest, in the list the chip opens. */
const CollaboratorRow = memo(function CollaboratorRow({
  id,
  name,
  color,
  avatarUrl,
  detail,
  dimmed,
  size,
  onSelectId,
}: RowProps): JSX.Element {
  return (
    <Box as="li" data-collaborator={id} data-dimmed={dimmed ? '' : undefined}>
      <Box
        as={onSelectId ? 'button' : 'div'}
        {...(onSelectId ? { type: 'button', onClick: () => onSelectId(id) } : {})}
        aria-label={onSelectId ? labelOf(name, detail, dimmed) : undefined}
        display="flex"
        alignItems="center"
        gap={2}
        width="100%"
        px={2}
        py={1}
        border="0"
        bg="transparent"
        color="fg.default"
        borderRadius="medium"
        textAlign="left"
        cursor={onSelectId ? 'pointer' : 'default'}
        hover={onSelectId ? { bg: 'neutral.muted' } : undefined}
        focusVisible={{ outline: '2px solid', outlineColor: 'accent.fg', outlineOffset: '-2px' }}
      >
        <Box display="flex" p={`${RING + GAP}px`} opacity={dimmed ? 0.5 : 1}>
          <Face name={name} color={color} avatarUrl={avatarUrl} size={size} />
        </Box>
        <Box display="grid" minWidth={0}>
          <Box as="span" fontSize={1} fontWeight="semibold" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {name}
          </Box>
          {detail || dimmed ? (
            <Box as="span" fontSize={0} color="fg.muted" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
              {[detail, dimmed ? 'away' : undefined].filter(Boolean).join(' · ')}
            </Box>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
});

type MoreProps = {
  rest: Collaborator[];
  size: number;
  overlap: number;
  onSelectId?: (id: string) => void;
};

/** The "+N" chip, and the list of the rest it opens. */
const MoreCollaborators = memo(function MoreCollaborators({ rest, size, overlap, onSelectId }: MoreProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const label = `${rest.length} more ${rest.length === 1 ? 'collaborator' : 'collaborators'}`;
  // Pressing one of the rest goes to them, and the list has done its work.
  const select = useMemo(
    () =>
      onSelectId
        ? (id: string) => {
            setOpen(false);
            onSelectId(id);
          }
        : undefined,
    [onSelectId],
  );
  return (
    <Box as="li" data-collaborators-more="" display="flex" position="relative" marginLeft={`-${overlap}px`}>
      <AnchoredOverlay
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        align="end"
        overlayProps={{ role: 'dialog', 'aria-label': label }}
        renderAnchor={anchorProps => (
          <Box
            as="button"
            type="button"
            {...(anchorProps as Record<string, unknown>)}
            aria-label={label}
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            height={size}
            minWidth={size}
            px={1}
            border="0"
            bg="neutral.muted"
            color="fg.default"
            borderRadius="full"
            fontSize={`${Math.max(9, Math.round(size * 0.4))}px`}
            fontWeight="semibold"
            lineHeight="1"
            cursor="pointer"
            boxShadow={`0 0 0 ${RING + GAP}px var(--bgColor-default)`}
            focusVisible={{ outline: '2px solid', outlineColor: 'accent.fg', outlineOffset: `${RING + GAP + 1}px` }}
          >
            +{rest.length}
          </Box>
        )}
      >
        <Box
          as="ul"
          aria-label={label}
          // With nothing to press in it, the list itself takes the keyboard,
          // so a long one can still be scrolled.
          tabIndex={select ? undefined : 0}
          display="grid"
          gap={1}
          m={0}
          p={2}
          minWidth={200}
          maxWidth={320}
          maxHeight={320}
          overflowY="auto"
          listStyle="none"
        >
          {rest.map(collaborator => (
            <CollaboratorRow
              key={collaborator.id}
              id={collaborator.id}
              name={collaborator.name}
              color={collaborator.color}
              avatarUrl={collaborator.avatarUrl}
              detail={collaborator.detail}
              dimmed={collaborator.focused === false}
              size={Math.min(size, 24)}
              onSelectId={select}
            />
          ))}
        </Box>
      </AnchoredOverlay>
    </Box>
  );
});

type StackProps = {
  collaborators: Collaborator[];
  max: number;
  size: number;
  loading: boolean;
  label: string;
  onSelectId?: (id: string) => void;
};

const CollaboratorStack = memo(
  function CollaboratorStack({ collaborators, max, size, loading, label, onSelectId }: StackProps): JSX.Element {
    const sorted = useMemo(() => ordered(collaborators), [collaborators]);
    const shown = useMemo(() => sorted.slice(0, max), [sorted, max]);
    const rest = useMemo(() => sorted.slice(max), [sorted, max]);
    const overlap = Math.round(size * 0.25);
    // Room for the rings, which are drawn outside the avatars' boxes.
    const edge = RING + GAP;

    const hover = useHoverCard<HoverCardRect>(CARD_TIMING);
    const reduced = usePrefersReducedMotion();
    /*
     * The hover machine is rebuilt on every render, and handing it to the
     * avatars would redraw them all each time a card opens or closes. They
     * get one object for life instead, which reads the latest machine when
     * it is called.
     */
    const live = useRef(hover);
    live.current = hover;
    const anchor = useMemo<HoverCardState<HoverCardRect>>(
      () => ({
        get active() {
          return live.current.active;
        },
        get activeKey() {
          return live.current.activeKey;
        },
        get closing() {
          return live.current.closing;
        },
        open: (key, at) => live.current.open(key, at),
        scheduleClose: () => live.current.scheduleClose(),
        cancelClose: () => live.current.cancelClose(),
      }),
      [],
    );

    if (sorted.length === 0) {
      return (
        <Box
          role="status"
          aria-busy="true"
          aria-label={label}
          data-collaborators="loading"
          display="inline-flex"
          alignItems="center"
          pl={`${overlap}px`}
        >
          {Array.from({ length: SKELETONS }, (_, index) => (
            <Box key={index} display="flex" marginLeft={`-${overlap}px`}>
              <AvatarSkeleton size={size} />
            </Box>
          ))}
        </Box>
      );
    }

    const carded = hover.active ? shown.find(collaborator => collaborator.id === hover.activeKey) : undefined;
    const cardHeight = carded?.detail ? CARD_HEIGHT.detail : CARD_HEIGHT.name;

    return (
      <>
        <Box
          as="ul"
          aria-label={label}
          aria-busy={loading ? 'true' : undefined}
          data-collaborators=""
          display="inline-flex"
          alignItems="center"
          m={0}
          p={`${edge}px`}
          pl={`${edge + overlap}px`}
          listStyle="none"
        >
          {shown.map(collaborator => (
            <CollaboratorAvatar
              key={collaborator.id}
              id={collaborator.id}
              name={collaborator.name}
              color={collaborator.color}
              avatarUrl={collaborator.avatarUrl}
              detail={collaborator.detail}
              dimmed={collaborator.focused === false}
              size={size}
              overlap={overlap}
              anchor={anchor}
              onSelectId={onSelectId}
            />
          ))}
          {rest.length > 0 ? (
            <MoreCollaborators rest={rest} size={size} overlap={overlap} onSelectId={onSelectId} />
          ) : null}
        </Box>
        {hover.active && carded ? (
          // The layer centres its card on the rectangle it is given: the one
          // handed over is where the card goes, under the avatar.
          <HoverCardLayer
            anchor={{
              left: hover.active.left,
              top: hover.active.top + hover.active.height + CARD_OFFSET,
              width: hover.active.width,
              height: cardHeight,
            }}
            onMouseEnter={hover.cancelClose}
            onMouseLeave={hover.scheduleClose}
          >
            <Card
              role="tooltip"
              data-collaborator-card={carded.id}
              variant="overlay"
              rounded="medium"
              border
              shadow="medium"
              display="grid"
              alignContent="center"
              height={cardHeight}
              maxWidth={240}
              px={2}
              style={{
                opacity: hover.closing ? 0 : 1,
                transition: reduced ? undefined : `opacity ${CARD_TIMING.motionMs}ms ease`,
              }}
            >
              <Box display="flex" alignItems="center" gap={2} minWidth={0}>
                <Box width={8} height={8} minWidth={8} borderRadius="50%" style={{ backgroundColor: carded.color }} />
                <Box as="span" fontSize={0} fontWeight="semibold" color="fg.default" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {carded.name}
                </Box>
              </Box>
              {carded.detail ? (
                <Box as="span" pl={3} fontSize={0} color="fg.muted" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {carded.detail}
                </Box>
              ) : null}
            </Card>
          </HoverCardLayer>
        ) : null}
      </>
    );
  },
  (previous, next) =>
    previous.max === next.max &&
    previous.size === next.size &&
    previous.loading === next.loading &&
    previous.label === next.label &&
    previous.onSelectId === next.onSelectId &&
    sameCollaborators(previous.collaborators, next.collaborators),
);

export function Collaborators({
  collaborators,
  max = 5,
  size = 24,
  loading = false,
  onSelect,
  'aria-label': label = 'Collaborators',
}: CollaboratorsProps): JSX.Element | null {
  /*
   * What `select` reads when it is called. Written on every render, so the
   * stack — which may not have redrawn for many of them — still calls the
   * caller's latest `onSelect` with its latest collaborator.
   */
  const latest = useRef({ collaborators, onSelect });
  latest.current = { collaborators, onSelect };
  const select = useCallback((id: string) => {
    const current = latest.current;
    const collaborator = current.collaborators.find(one => one.id === id);
    if (collaborator) {
      current.onSelect?.(collaborator);
    }
  }, []);

  if (collaborators.length === 0 && !loading) {
    return null;
  }
  return (
    <CollaboratorStack
      collaborators={collaborators}
      max={Math.max(0, Math.floor(max))}
      size={size}
      loading={loading}
      label={label}
      onSelectId={onSelect ? select : undefined}
    />
  );
}

export default Collaborators;
