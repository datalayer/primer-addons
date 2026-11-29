/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useState } from 'react';
import { Button, Text } from '@primer/react';
import { Box, ProgressRing, SpinnerBar, Timer } from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

function RestartableTimer() {
  const [duration, setDuration] = useState(30);
  return (
    <Row>
      <Text>Session ends in <Timer duration={duration} /></Text>
      <Button size="small" onClick={() => setDuration(duration === 30 ? 31 : 30)}>Restart</Button>
    </Row>
  );
}

const EXAMPLES: Example[] = [
  {
    title: 'Progress ring',
    caption: 'A ring of segments filled to progress (0 to 100), in the accent colour by default or any color; title describes it.',
    code: `<ProgressRing progress={25} title="25% used" />
<ProgressRing progress={80} color="var(--fgColor-attention)" width={48} height={48} />`,
    render: () => (
      <Row>
        {[0, 25, 50, 80, 100].map(progress => (
          <Box key={progress} display="grid" justifyItems="center" gap={1}>
            <ProgressRing
              progress={progress}
              title={`${progress}% used`}
              color={progress >= 80 ? 'var(--fgColor-attention)' : undefined}
              width={40}
              height={40}
            />
            <Text sx={{ fontSize: 0, color: 'fg.muted' }}>{progress}%</Text>
          </Box>
        ))}
      </Row>
    ),
  },
  {
    title: 'Timer',
    caption: 'Seconds left, counting down from duration; a new duration starts it again.',
    code: `<Timer duration={30} />`,
    render: () => <RestartableTimer />,
  },
  {
    title: 'Spinner bar',
    caption: 'A progress bar that fills and starts again: work under way, of no known length.',
    code: `<SpinnerBar />`,
    render: () => <SpinnerBar />,
  },
];

export function ProgressDemo() {
  return <Examples examples={EXAMPLES} />;
}
