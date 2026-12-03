/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The gallery's page of examples: each with a title, a line saying what it
 * shows, the example drawn in a card and the code that draws it — the layout
 * ButtonDemo set, shared by the demos that came over from Datalayer core.
 * Switching the theme or the colour mode redraws them all.
 */

import type { ReactNode } from 'react';
import { Heading, Text } from '@primer/react';
import { Box } from '@datalayer/primer-addons';
import { ExampleCode } from './BoxDemo';

export type Example = {
  title: string;
  caption: string;
  code: string;
  render: () => ReactNode;
};

export const Row = ({ children }: { children: ReactNode }) => (
  <Box display="flex" flexWrap="wrap" alignItems="center" gap={3}>
    {children}
  </Box>
);

export function Examples({ examples }: { examples: Example[] }) {
  return (
    <Box display="grid" gridTemplateColumns="minmax(0, 1fr)" gap={4}>
      {examples.map(example => (
        <Box as="section" key={example.title} aria-label={example.title} display="grid" gridTemplateColumns="minmax(0, 1fr)" gap={2}>
          <Heading as="h3" sx={{ fontSize: 2, m: 0 }}>{example.title}</Heading>
          <Text as="p" sx={{ color: 'fg.muted', fontSize: 1, m: 0 }}>{example.caption}</Text>
          <Box p={3} border="1px solid" borderColor="border.default" borderRadius="card">
            {example.render()}
          </Box>
          <ExampleCode code={example.code} />
        </Box>
      ))}
    </Box>
  );
}
