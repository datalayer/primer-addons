/*
 * Copyright (c) 2023-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The open tab kept in the address, with no router of its own: the host hands
 * in its search parameters and their setter, as React Router's
 * `useSearchParams()` returns them, so `useTabParam(ids, useSearchParams())`
 * is the whole binding.
 *
 * @module components/tabs/useTabParam
 */

import { useCallback } from 'react';

/**
 * The address's search parameters and how to replace them: the pair React
 * Router's `useSearchParams()` returns, or any state shaped the same way.
 */
export type TabSearch = readonly [
  URLSearchParams,
  (next: URLSearchParams, options: { replace: boolean }) => void,
];

/**
 * The open tab kept in the address under `param` (`tab` by default): the
 * first of `ids` when absent or unknown, and dropped from the address when it
 * is the first, so the view's own address opens it. Choosing a tab replaces
 * the address rather than pushing one, and keeps its other parameters.
 */
export function useTabParam<T extends string>(
  ids: ReadonlyArray<T>,
  [search, setSearch]: TabSearch,
  param = 'tab',
): [T, (id: T) => void] {
  const asked = search.get(param);
  const open = (ids as ReadonlyArray<string>).includes(asked ?? '')
    ? (asked as T)
    : ids[0];
  const choose = useCallback(
    (id: T) => {
      const next = new URLSearchParams(search);
      if (id === ids[0]) {
        next.delete(param);
      } else {
        next.set(param, id);
      }
      setSearch(next, { replace: true });
    },
    [search, setSearch, ids, param],
  );
  return [open, choose];
}

export default useTabParam;
