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
 * A long body is filtered. Give the card its `rows` (each with the text it is
 * found by) in place of children, and:
 *
 * - `filter` on the card puts a filter field at the top of its body, over its
 *   own rows: what is typed keeps the rows whose text has every word, the
 *   field says how many (`3 of 120`), a cross and Escape clear it, and a
 *   sentence stands where nothing matches.
 * - `CollapsibleCardGroup` around several cards puts one filter field above
 *   them all: each card keeps the rows that match (all of them when its own
 *   title matches), a card with none is not drawn, the cards that match open,
 *   and the field counts the rows kept across the cards.
 *
 * `FilterField` is the field alone, for a list that is not folded.
 *
 * @module CollapsibleCard
 */

import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button, Text, TextInput } from '@primer/react';
import { ChevronRightIcon, SearchIcon, XIcon } from '@primer/octicons-react';
import { Box } from '../box/Box';
import { Card, type CardProps } from './Card';

// ---------------------------------------------------------------------------
// The filter: what matches, and the field
// ---------------------------------------------------------------------------

/** The words of a filter, lower case; none when it is blank. */
const wordsOf = (query: string): string[] => query.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * Whether a text is kept by a filter: it has every word typed, whatever the
 * case and the order. A blank filter keeps everything.
 */
export const matchesFilter = (text: string, query: string): boolean => {
  const words = wordsOf(query);
  if (!words.length) {
    return true;
  }
  const hay = text.toLowerCase();
  return words.every(word => hay.includes(word));
};

const isFiltering = (query: string): boolean => wordsOf(query).length > 0;

/** A filter's words and state, on a card or on a group of cards. */
export type CollapsibleFilterOptions = {
  /** The field's accessible name, and its placeholder unless one is given. `Filter` by default. */
  label?: string;
  placeholder?: string;
  /** What is typed, when the host holds it. */
  value?: string;
  /** What is typed at first, when the filter holds it. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** The sentence where nothing matches. `Nothing matches.` by default. */
  empty?: React.ReactNode;
  /** On a card: the number of rows from which the field is drawn (a short list needs none). `0` by default. */
  from?: number;
};

export type FilterFieldProps = {
  /** The field's accessible name, and its placeholder unless one is given. */
  label: string;
  placeholder?: string;
  /** What is typed, when the host holds it. */
  value?: string;
  /** What is typed at first, when the field holds it. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** How many things the filter keeps: said beside the field while something is typed. */
  count?: number;
  /** Out of how many. */
  total?: number;
  /** The count's words: `3 of 120` by default. */
  countWords?: (count: number, total: number | undefined) => string;
  /** The field's width; the whole line with `block`. */
  width?: React.ComponentProps<typeof Box>['width'];
  block?: boolean;
  size?: 'small' | 'medium' | 'large';
};

const countOf = (count: number, total: number | undefined): string =>
  total === undefined ? `${count}` : `${count} of ${total}`;

/**
 * A text filter: a labelled field with a search glyph, a cross that clears it
 * (and Escape, while something is typed), and beside it how many things it
 * keeps, said to a screen reader as it changes.
 */
export const FilterField = ({
  label,
  placeholder,
  value,
  defaultValue = '',
  onChange,
  count,
  total,
  countWords = countOf,
  width = ['100%', '100%', 300],
  block = false,
  size,
}: FilterFieldProps): React.JSX.Element => {
  const [held, setHeld] = useState(defaultValue);
  const typed = value ?? held;
  const input = useRef<HTMLInputElement>(null);
  const write = (next: string) => {
    if (value === undefined) {
      setHeld(next);
    }
    onChange?.(next);
  };
  const clear = () => {
    write('');
    input.current?.focus();
  };
  return (
    <Box data-filter-field="" display="flex" alignItems="center" gap={2} flexWrap="wrap" width={block ? '100%' : undefined}>
      <Box width={block ? '100%' : width} flex={block ? '1 1 auto' : undefined}>
        <TextInput
          ref={input}
          block
          size={size}
          leadingVisual={SearchIcon}
          aria-label={label}
          placeholder={placeholder ?? label}
          value={typed}
          onChange={event => write(event.target.value)}
          onKeyDown={event => {
            // Escape clears what is typed, and only then: with nothing typed it is the page's (a dialog closes).
            if (event.key === 'Escape' && typed) {
              event.preventDefault();
              event.stopPropagation();
              clear();
            }
          }}
          trailingAction={
            typed ? <TextInput.Action icon={XIcon} aria-label="Clear the filter" onClick={clear} /> : undefined
          }
        />
      </Box>
      <Text
        role="status"
        aria-live="polite"
        data-filter-count=""
        sx={{ fontSize: 0, color: 'fg.muted', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        {isFiltering(typed) && count !== undefined ? countWords(count, total) : ''}
      </Text>
    </Box>
  );
};

/** Where nothing matches: the sentence, and a way back. */
const NothingMatches = ({ says, onClear }: { says: React.ReactNode; onClear: () => void }): React.JSX.Element => (
  <Box
    data-filter-empty=""
    display="flex"
    alignItems="center"
    justifyContent="center"
    gap={2}
    flexWrap="wrap"
    p={3}
    color="fg.muted"
    fontSize={1}
  >
    <span>{says}</span>
    <Button size="small" variant="invisible" onClick={onClear}>
      Clear the filter
    </Button>
  </Box>
);

const NOTHING_MATCHES = 'Nothing matches.';

// ---------------------------------------------------------------------------
// A group's filter, as its cards read it
// ---------------------------------------------------------------------------

type GroupReport = { kept: number; total: number; drawn: boolean };

type GroupFilter = {
  query: string;
  /** A card says what it keeps; `null` when it leaves. */
  report: (id: string, report: GroupReport | null) => void;
};

const GroupFilterContext = createContext<GroupFilter | null>(null);

// ---------------------------------------------------------------------------
// The card
// ---------------------------------------------------------------------------

/** A row of a card's body, with the text a filter finds it by. */
export type CollapsibleCardRow = {
  key: string;
  /** What a filter reads: the row's name, its description, its labels. */
  text: string;
  content: React.ReactNode;
};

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
  /** The body's rows, each with the text it is found by: what a filter (the card's, a group's) narrows. Drawn after `children`. */
  rows?: readonly CollapsibleCardRow[];
  /** A filter field at the top of the body, over `rows`: `true`, or its words and state. */
  filter?: boolean | CollapsibleFilterOptions;
  /** What a group's filter finds the card itself by (all its rows are then kept). The `title` by default, when it is a string. */
  filterText?: string;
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
  rows,
  filter,
  filterText,
  children,
  ...card
}: CollapsibleCardProps): React.JSX.Element | null => {
  const bodyId = useId();
  const [held, setHeld] = useState(defaultOpen);

  // The group's filter: the rows it keeps, all of them when it names the card itself.
  const group = useContext(GroupFilterContext);
  const groupQuery = group?.query ?? '';
  const groupFiltering = isFiltering(groupQuery);
  const named = groupFiltering && matchesFilter(filterText ?? (typeof title === 'string' ? title : ''), groupQuery);
  const groupRows = useMemo(
    () => (!rows ? [] : !groupFiltering || named ? rows : rows.filter(row => matchesFilter(row.text, groupQuery))),
    [rows, groupFiltering, named, groupQuery],
  );
  const kept = rows ? groupRows.length : !groupFiltering || named ? 1 : 0;
  const total = rows ? rows.length : 1;
  const drawn = !groupFiltering || named || kept > 0;
  const report = group?.report;
  const cardId = useId();
  useEffect(() => {
    report?.(cardId, { kept, total, drawn });
  }, [report, cardId, kept, total, drawn]);
  useEffect(() => () => report?.(cardId, null), [report, cardId]);

  // The card's own filter, over what the group kept.
  const own: CollapsibleFilterOptions | null = filter ? (filter === true ? {} : filter) : null;
  const [ownHeld, setOwnHeld] = useState(own?.defaultValue ?? '');
  const ownQuery = own ? (own.value ?? ownHeld) : '';
  const writeOwn = (next: string) => {
    if (own?.value === undefined) {
      setOwnHeld(next);
    }
    own?.onChange?.(next);
  };
  const ownField = Boolean(own && rows && rows.length >= (own.from ?? 0));
  const visibleRows = useMemo(
    () => (ownField && isFiltering(ownQuery) ? groupRows.filter(row => matchesFilter(row.text, ownQuery)) : groupRows),
    [ownField, ownQuery, groupRows],
  );

  // While a group filters, a card that matches is open, until its header says otherwise; the choice ends with the filter.
  const [whileFiltering, setWhileFiltering] = useState<boolean | null>(null);
  useEffect(() => {
    if (!groupFiltering) {
      setWhileFiltering(null);
    }
  }, [groupFiltering]);
  const heldNow = groupFiltering ? (whileFiltering ?? true) : held;
  const shown = (open ?? heldNow) && !disabled;
  const toggle = () => {
    if (disabled) {
      return;
    }
    const next = !(open ?? heldNow);
    if (open === undefined) {
      if (groupFiltering) {
        setWhileFiltering(next);
      } else {
        setHeld(next);
      }
    }
    onToggle?.(next);
  };
  if (!drawn) {
    return null;
  }
  const narrowed = rows !== undefined && visibleRows.length !== rows.length;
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
            {narrowed ? (
              <Text
                data-collapsible-kept=""
                sx={{ color: 'accent.fg', fontWeight: 'normal', ml: 2, fontSize: 0, fontVariantNumeric: 'tabular-nums' }}
              >
                {countOf(visibleRows.length, rows?.length)}
              </Text>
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
          {ownField ? (
            <Box data-collapsible-filter="" px={bodyPadding ? 0 : 3} py={bodyPadding ? 0 : 2} mb={bodyPadding ? 3 : 0}>
              <FilterField
                label={own?.label ?? 'Filter'}
                placeholder={own?.placeholder}
                value={ownQuery}
                onChange={writeOwn}
                count={visibleRows.length}
                total={groupRows.length}
                size="small"
              />
            </Box>
          ) : null}
          {children}
          {visibleRows.map(row => (
            <React.Fragment key={row.key}>{row.content}</React.Fragment>
          ))}
          {ownField && isFiltering(ownQuery) && !visibleRows.length ? (
            <NothingMatches says={own?.empty ?? NOTHING_MATCHES} onClear={() => writeOwn('')} />
          ) : null}
        </Box>
      ) : null}
    </Card>
  );
};

// ---------------------------------------------------------------------------
// A group of cards under one filter
// ---------------------------------------------------------------------------

export type CollapsibleCardGroupProps = Omit<React.ComponentProps<typeof Box>, 'children'> & {
  /** The group's filter: its words and state. `false` for a group without one. */
  filter?: boolean | Omit<CollapsibleFilterOptions, 'from'>;
  /** Beside the filter field: the host's other controls (a segmented control, a button). */
  toolbar?: React.ReactNode;
  /** The space between the cards: `3` by default. */
  gap?: number;
  children?: React.ReactNode;
};

/**
 * Several `CollapsibleCard`s under one filter field. What is typed is read by
 * every card inside, however deep: each keeps its rows that match, a card
 * with none is not drawn, those that match open. The field counts the rows
 * kept across the cards, and a sentence stands where no card is left.
 */
export const CollapsibleCardGroup = ({
  filter = true,
  toolbar,
  gap = 3,
  children,
  ...box
}: CollapsibleCardGroupProps): React.JSX.Element => {
  const options: Omit<CollapsibleFilterOptions, 'from'> | null = filter ? (filter === true ? {} : filter) : null;
  const [held, setHeld] = useState(options?.defaultValue ?? '');
  const query = options ? (options.value ?? held) : '';
  const write = (next: string) => {
    if (options?.value === undefined) {
      setHeld(next);
    }
    options?.onChange?.(next);
  };
  const [reports, setReports] = useState<ReadonlyMap<string, GroupReport>>(new Map());
  const report = useCallback((id: string, next: GroupReport | null) => {
    setReports(current => {
      const before = current.get(id);
      if (
        next === null
          ? !before
          : before && before.kept === next.kept && before.total === next.total && before.drawn === next.drawn
      ) {
        return current;
      }
      const after = new Map(current);
      if (next === null) {
        after.delete(id);
      } else {
        after.set(id, next);
      }
      return after;
    });
  }, []);
  const context = useMemo(() => ({ query, report }), [query, report]);
  let kept = 0;
  let total = 0;
  let drawn = 0;
  reports.forEach(entry => {
    kept += entry.kept;
    total += entry.total;
    drawn += entry.drawn ? 1 : 0;
  });
  const nothing = isFiltering(query) && reports.size > 0 && drawn === 0;
  return (
    <Box data-collapsible-card-group="" {...box}>
      {options || toolbar ? (
        <Box display="flex" alignItems="center" gap={3} flexWrap="wrap" mb={3}>
          {options ? (
            <FilterField
              label={options.label ?? 'Filter'}
              placeholder={options.placeholder}
              value={query}
              onChange={write}
              count={reports.size ? kept : undefined}
              total={total}
            />
          ) : null}
          {toolbar}
        </Box>
      ) : null}
      <GroupFilterContext.Provider value={context}>
        <Box display="grid" gap={gap}>
          {children}
        </Box>
      </GroupFilterContext.Provider>
      {nothing ? (
        <Card border shadow="none" p={2} dashed>
          <NothingMatches says={options?.empty ?? NOTHING_MATCHES} onClear={() => write('')} />
        </Card>
      ) : null}
    </Box>
  );
};

export default CollapsibleCard;
