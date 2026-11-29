/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/** A row of tabs that are routes, navigated by the host. */

import { afterEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@primer/react';
import { PlayIcon } from '@primer/octicons-react';
import { RouteTabs } from '../RouteTabs';

afterEach(cleanup);

const ITEMS = [
  { key: 'overview', label: 'Overview', to: '/agents/a' },
  { key: 'runs', label: 'Runs', to: '/agents/a/runs', count: 3, icon: PlayIcon },
  { key: 'tools', label: 'Tools', to: '/agents/a/tools', count: null },
];

describe('RouteTabs', () => {
  it('draws a named tablist, the current tab selected', () => {
    render(
      <ThemeProvider>
        <RouteTabs label="Agent" items={ITEMS} current="runs" navigate={() => undefined} />
      </ThemeProvider>,
    );
    expect(screen.getByRole('tablist', { name: 'Agent' })).toBeTruthy();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map(tab => tab.getAttribute('data-tab'))).toEqual(['overview', 'runs', 'tools']);
    expect(tabs.map(tab => tab.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
  });

  it('counts a number only, and draws the icon of a tab that has one', () => {
    render(
      <ThemeProvider>
        <RouteTabs label="Agent" items={ITEMS} current="overview" navigate={() => undefined} />
      </ThemeProvider>,
    );
    const [overview, runs, tools] = screen.getAllByRole('tab');
    expect(runs.textContent).toContain('3');
    expect(runs.querySelector('svg')).not.toBeNull();
    expect(overview.querySelector('svg')).toBeNull();
    expect(tools.textContent).toBe('Tools');
  });

  it('navigates to the chosen tab’s address', () => {
    const navigate = vi.fn();
    render(
      <ThemeProvider>
        <RouteTabs label="Agent" items={ITEMS} current="overview" navigate={navigate} />
      </ThemeProvider>,
    );
    fireEvent.click(screen.getByRole('tab', { name: /Tools/ }));
    expect(navigate).toHaveBeenCalledWith('/agents/a/tools');
  });
});
