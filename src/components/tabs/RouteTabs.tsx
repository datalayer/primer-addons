/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * A row of tabs that are routes: the selected one is in the address, so a
 * link opens a page on its tab and the back button returns to the last one.
 * Underlined, the open tab in the accent; a row too long for its width
 * scrolls rather than wrapping.
 *
 * The component has no router of its own: `navigate` is the host's, called
 * with the chosen tab's `to`.
 *
 * @module components/tabs/RouteTabs
 */

import type { JSX } from 'react';
import { CounterLabel } from '@primer/react';
import type { Icon } from '@primer/octicons-react';
import { Box } from '../box/Box';

export type RouteTab = {
  key: string;
  label: string;
  /** Where the tab lives. */
  to: string;
  /** A count shown after the label, when there is one. */
  count?: number | null;
  /**
   * A mark before the label, when the tab has one. It is the same mark the
   * destination wears elsewhere in the application, so a row of tabs and the
   * sidebar name the same thing the same way.
   */
  icon?: Icon;
};

export type RouteTabsProps = {
  /** What the tabs are of, said to assistive technology. */
  label: string;
  items: ReadonlyArray<RouteTab>;
  /** The key of the open tab. */
  current: string;
  /** The host's navigation, called with the chosen tab's `to`. */
  navigate: (to: string) => void;
};

export const RouteTabs = ({
  label,
  items,
  current,
  navigate,
}: RouteTabsProps): JSX.Element => (
  <Box
    role="tablist"
    aria-label={label}
    display="flex"
    gap={1}
    borderBottom="1px solid"
    borderColor="border.default"
    mb={3}
    overflowX="auto"
  >
    {items.map(item => {
      const selected = item.key === current;
      return (
        <Box
          as="button"
          type="button"
          key={item.key}
          role="tab"
          aria-selected={selected}
          data-tab={item.key}
          onClick={() => navigate(item.to)}
          appearance="none"
          background="none"
          border="none"
          borderBottom="2px solid"
          borderBottomColor={selected ? 'accent.fg' : 'transparent'}
          color={selected ? 'fg.default' : 'fg.muted'}
          fontWeight={selected ? 'semibold' : 'normal'}
          fontSize={1}
          px={2}
          py={2}
          cursor="pointer"
          whiteSpace="nowrap"
          display="inline-flex"
          alignItems="center"
          gap={2}
          hover={{ color: 'fg.default' }}
        >
          {item.icon ? (
            <Box
              as="span"
              aria-hidden="true"
              display="inline-flex"
              color={selected ? 'accent.fg' : 'fg.muted'}
            >
              <item.icon size={16} />
            </Box>
          ) : null}
          {item.label}
          {typeof item.count === 'number' ? (
            <CounterLabel>{item.count}</CounterLabel>
          ) : null}
        </Box>
      );
    })}
  </Box>
);

export default RouteTabs;
