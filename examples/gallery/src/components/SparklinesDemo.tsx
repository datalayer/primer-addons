/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useEffect, useState } from 'react';
import { Button, Text } from '@primer/react';
import { Box, Sparklines, SparklinesLine } from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

const DATA = [5, 10, 5, 20, 8, 15, 12, 18, 9, 22, 14, 25];

function Live() {
  const [data, setData] = useState<number[]>(DATA);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setData(previous => [...previous.slice(-29), Math.round(Math.random() * 100)]);
    }, 600);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <Sparklines data={data} limit={30} width={240} height={48} min={0} max={100}>
      <SparklinesLine color="var(--fgColor-success)" />
    </Sparklines>
  );
}

/** Several metrics, each with the trend of its last weeks: a sparkline the size of a word per row. */
const METRICS: { name: string; value: string; change: string; data: number[]; color: string }[] = [
  { name: 'Revenue', value: '25k', change: '+18%', data: [5, 10, 5, 20, 8, 15, 12, 18, 9, 22, 14, 25], color: 'var(--fgColor-success)' },
  { name: 'Sessions', value: '1,240', change: '+6%', data: [30, 32, 31, 35, 34, 38, 36, 40, 39, 41, 43, 44], color: 'var(--fgColor-accent)' },
  { name: 'Credits', value: '312', change: '−4%', data: [40, 38, 42, 36, 39, 35, 37, 33, 36, 34, 32, 31], color: 'var(--fgColor-attention)' },
  { name: 'Errors', value: '3', change: '−60%', data: [9, 7, 8, 6, 7, 5, 4, 5, 3, 4, 2, 3], color: 'var(--fgColor-danger)' },
  { name: 'Agents', value: '18', change: '+2', data: [10, 10, 11, 12, 12, 13, 14, 14, 15, 16, 17, 18], color: 'var(--fgColor-done)' },
  { name: 'Latency', value: '420 ms', change: '±0%', data: [44, 40, 46, 42, 45, 41, 43, 47, 42, 44, 41, 42], color: 'var(--fgColor-muted)' },
];

function Many() {
  return (
    <Box
      display="grid"
      gridTemplateColumns="auto auto 64px auto"
      alignItems="center"
      columnGap={3}
      rowGap={2}
      sx={{ fontSize: 1 }}
    >
      {METRICS.map(metric => (
        <Box key={metric.name} display="contents">
          <Text sx={{ color: 'fg.muted' }}>{metric.name}</Text>
          <Text sx={{ fontWeight: 'semibold', textAlign: 'right' }}>{metric.value}</Text>
          <Sparklines data={metric.data} width={64} height={16}>
            <SparklinesLine color={metric.color} />
          </Sparklines>
          <Text sx={{ color: 'fg.muted', fontSize: 0 }}>{metric.change}</Text>
        </Box>
      ))}
    </Box>
  );
}

/** The line drawn from its start, again at each Replay: the path's dash offset eased to nothing. */
function Drawn() {
  const [run, setRun] = useState(0);
  return (
    <Box display="flex" alignItems="center" gap={3}>
      <Box
        key={run}
        sx={{
          '& path': {
            strokeDasharray: 1000,
            strokeDashoffset: 1000,
            animation: 'dlaSparklineDraw 1.6s ease-out forwards',
          },
          '@keyframes dlaSparklineDraw': { to: { strokeDashoffset: 0 } },
          '@media (prefers-reduced-motion: reduce)': { '& path': { animation: 'none', strokeDashoffset: 0 } },
        }}
      >
        <Sparklines data={DATA} width={240} height={48}>
          <SparklinesLine color="var(--fgColor-accent)" style={{ strokeWidth: 2 }} />
        </Sparklines>
      </Box>
      <Button size="small" onClick={() => setRun(value => value + 1)}>
        Replay
      </Button>
    </Box>
  );
}

const EXAMPLES: Example[] = [
  {
    title: 'Small, beside a number',
    caption: 'A sparkline the size of a word, inline with the figure it tells the trend of.',
    code: `<Text>Revenue 25k</Text>
<Sparklines data={samples} width={64} height={16}>
  <SparklinesLine color="var(--fgColor-success)" />
</Sparklines>`,
    render: () => (
      <Box display="flex" alignItems="center" gap={2}>
        <Text sx={{ fontWeight: 'semibold' }}>Revenue 25k</Text>
        <Sparklines data={DATA} width={64} height={16}>
          <SparklinesLine color="var(--fgColor-success)" />
        </Sparklines>
        <Text sx={{ color: 'fg.muted', fontSize: 0 }}>12 weeks</Text>
      </Box>
    ),
  },
  {
    title: 'Many small, one per metric',
    caption: 'A sparkline per row of a table of figures: each the trend of its own metric, in its own color, read at a glance.',
    code: `{metrics.map(metric => (
  <>
    <Text>{metric.name}</Text>
    <Text>{metric.value}</Text>
    <Sparklines data={metric.data} width={64} height={16}>
      <SparklinesLine color={metric.color} />
    </Sparklines>
    <Text>{metric.change}</Text>
  </>
))}`,
    render: () => <Many />,
  },
  {
    title: 'Drawn, an animation',
    caption: 'The line draws itself from its start: its path dashed and the dash offset eased to nothing. Still for a reader who asked for less motion.',
    code: `<Box sx={{
  '& path': { strokeDasharray: 1000, strokeDashoffset: 1000,
              animation: 'draw 1.6s ease-out forwards' },
  '@keyframes draw': { to: { strokeDashoffset: 0 } },
}}>
  <Sparklines data={samples}><SparklinesLine /></Sparklines>
</Box>`,
    render: () => <Drawn />,
  },
  {
    title: 'A line of numbers',
    caption: 'Sparklines scales data into its width and height; SparklinesLine draws it, in any color.',
    code: `<Sparklines data={[5, 10, 5, 20, 8, 15]} width={160} height={40}>
  <SparklinesLine color="var(--fgColor-accent)" />
</Sparklines>`,
    render: () => (
      <Row>
        <Sparklines data={DATA} width={160} height={40}>
          <SparklinesLine color="var(--fgColor-accent)" />
        </Sparklines>
        <Sparklines data={DATA} width={160} height={40}>
          <SparklinesLine color="var(--fgColor-done)" style={{ strokeWidth: 2 }} />
        </Sparklines>
      </Row>
    ),
  },
  {
    title: 'Live, with a fixed scale',
    caption: 'limit keeps the last points, min and max fix the scale so the line does not jump.',
    code: `<Sparklines data={samples} limit={30} min={0} max={100}>
  <SparklinesLine color="var(--fgColor-success)" />
</Sparklines>`,
    render: () => <Live />,
  },
];

export function SparklinesDemo() {
  return <Examples examples={EXAMPLES} />;
}
