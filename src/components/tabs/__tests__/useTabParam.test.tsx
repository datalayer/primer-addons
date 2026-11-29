/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

// @vitest-environment jsdom

/** The open tab in the address, through the search pair the host hands in. */

import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import { useTabParam, type TabSearch } from '../useTabParam';

const IDS = ['overview', 'runs', 'tools'] as const;

/** The search pair as a router keeps it: the setter replaces the parameters. */
function useSearch(initial: string, spy = vi.fn()) {
  const [search, setSearch] = useState(() => new URLSearchParams(initial));
  const replace = (next: URLSearchParams, options: { replace: boolean }) => {
    spy(next, options);
    setSearch(next);
  };
  return { pair: [search, replace] as TabSearch };
}

describe('useTabParam', () => {
  it('opens the first tab when the address names none, or one it does not know', () => {
    for (const initial of ['', '?tab=nowhere']) {
      const { result } = renderHook(() => {
        const { pair } = useSearch(initial);
        return useTabParam(IDS, pair);
      });
      expect(result.current[0]).toBe('overview');
    }
  });

  it('opens the tab the address names', () => {
    const { result } = renderHook(() => useTabParam(IDS, useSearch('?tab=runs').pair));
    expect(result.current[0]).toBe('runs');
  });

  it('writes the tab chosen into the address, replacing it and keeping the other parameters', () => {
    const replace = vi.fn();
    const { result } = renderHook(() => {
      const { pair } = useSearch('?launch=1', replace);
      return { tab: useTabParam(IDS, pair), search: pair[0] };
    });
    act(() => result.current.tab[1]('tools'));
    expect(result.current.tab[0]).toBe('tools');
    expect(result.current.search.get('tab')).toBe('tools');
    expect(result.current.search.get('launch')).toBe('1');
    expect(replace).toHaveBeenLastCalledWith(expect.any(URLSearchParams), { replace: true });
  });

  it('drops the parameter when the first tab is chosen, so the view’s own address opens it', () => {
    const { result } = renderHook(() => {
      const { pair } = useSearch('?tab=runs&launch=1');
      return { tab: useTabParam(IDS, pair), search: pair[0] };
    });
    act(() => result.current.tab[1]('overview'));
    expect(result.current.tab[0]).toBe('overview');
    expect(result.current.search.has('tab')).toBe(false);
    expect(result.current.search.toString()).toBe('launch=1');
  });

  it('reads and writes the parameter it is given', () => {
    const { result } = renderHook(() => {
      const { pair } = useSearch('?tab=runs&view=tools');
      return { tab: useTabParam(IDS, pair, 'view'), search: pair[0] };
    });
    expect(result.current.tab[0]).toBe('tools');
    act(() => result.current.tab[1]('runs'));
    expect(result.current.search.get('view')).toBe('runs');
    expect(result.current.search.get('tab')).toBe('runs');
  });
});
