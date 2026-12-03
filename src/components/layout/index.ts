/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The layouts: how a page, or a part of one, places what it holds. Each is
 * a `Box` with a few props of its own, takes every other `Box` prop, uses
 * the theme's space scale for its gaps, and is responsive without being
 * told: most by the width of what holds them rather than the screen's.
 */

export * from './layoutProps';
export * from './Stack';
export * from './Cluster';
export * from './Center';
export * from './Grid';
export * from './Sidebar';
export * from './Split';
export * from './Switcher';
export * from './HolyGrail';
export * from './Masonry';
export * from './masonryLayout';
export { MasonryEngine, MASONRY_ITEM_ATTRIBUTE, MASONRY_SPAN_ATTRIBUTE, type MasonryEngineOptions, type MasonryLayoutInfo } from './masonryEngine';
