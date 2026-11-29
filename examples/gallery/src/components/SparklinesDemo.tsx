/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useEffect, useState } from 'react';
import { Sparklines, SparklinesLine } from '@datalayer/primer-addons';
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

const EXAMPLES: Example[] = [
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
