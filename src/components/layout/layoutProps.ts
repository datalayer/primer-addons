/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * What the layouts share: their `Box` props and the few values they resolve
 * themselves (a length, a value per breakpoint).
 */

import type { ElementType, HTMLAttributes, ReactNode, CSSProperties } from 'react';
import type { BoxProps, BoxPseudoProps, BoxResponsive, BoxStyleProps } from '../box/Box';

/**
 * `Box`'s props without the ones a layout sets itself. Spelled out rather
 * than `Omit<BoxProps, …>`: `BoxProps` has an index signature, and `Omit`
 * over one drops every named key.
 */
export type LayoutBoxProps<Own extends keyof BoxStyleProps = never> = Omit<BoxStyleProps, Own> &
  BoxPseudoProps &
  Omit<HTMLAttributes<HTMLElement>, keyof BoxStyleProps | 'as'> & {
    /** The element or component to render, `div` by default. */
    as?: ElementType;
    sx?: BoxProps['sx'];
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
  };

/** A gap: an index of Primer's space scale (`3` is 16px), pixels past its end, or CSS; one or one per breakpoint. */
export type LayoutGap = BoxStyleProps['gap'];

/** A length: a number is pixels, a string is CSS as written. */
export type LayoutLength = number | string;

/** A length as CSS. */
export const cssLength = (value: LayoutLength): string => (typeof value === 'number' ? (value === 0 ? '0' : `${value}px`) : value);

/** A value, or one per breakpoint, through `map`; the gaps (`null`) are kept. */
export function mapResponsive<T, U>(value: BoxResponsive<T>, map: (one: T) => U): U | Array<U | null> | undefined {
  if (Array.isArray(value)) {
    return (value as ReadonlyArray<T | null | undefined | false>).map(one =>
      one === null || one === undefined || one === false ? null : map(one),
    );
  }
  return value === null || value === undefined || value === false ? undefined : map(value as T);
}
