/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Heading } from '@primer/react';
import { AnimatedText } from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

const EXAMPLES: Example[] = [
  {
    title: 'A word that changes',
    caption: 'prefix, words cycling every intervalMs, suffix. color takes a Primer foreground token (accent, success, attention, severe, done, muted), so it follows the theme, or any CSS colour.',
    code: `<AnimatedText prefix="Agents that " words={['analyse', 'report', 'alert']} suffix=" for you." color="accent" />`,
    render: () => (
      <Heading as="h2" sx={{ fontSize: 4, m: 0 }}>
        <AnimatedText prefix="Agents that " words={['analyse', 'report', 'alert']} suffix=" for you." color="accent" />
      </Heading>
    ),
  },
  {
    title: 'Several moving parts',
    caption: 'parts mixes fixed text with groups of words, each in its own colour; transitionMs sets the fade.',
    code: `<AnimatedText
  parts={['Run ', { words: ['notebooks', 'agents'], color: 'success' }, ' on ', { words: ['GPUs', 'CPUs'], color: 'done' }]}
  intervalMs={1800}
/>`,
    render: () => (
      <Heading as="h3" sx={{ fontSize: 3, m: 0 }}>
        <AnimatedText
          parts={['Run ', { words: ['notebooks', 'agents', 'apps'], color: 'success' }, ' on ', { words: ['GPUs', 'CPUs'], color: 'done' }]}
          intervalMs={1800}
        />
      </Heading>
    ),
  },
];

export function AnimatedTextDemo() {
  return <Examples examples={EXAMPLES} />;
}
