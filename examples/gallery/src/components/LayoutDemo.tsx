/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * primer-addons' layouts: Stack, Cluster, Center, Grid, Sidebar, Split,
 * Switcher and Holy Grail, each in a frame whose corner can be dragged — most
 * follow the width of what holds them, not the screen's — then Masonry, with
 * cards of unequal heights, a picture that arrives late, and hundreds of
 * cards with the time each layout took.
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, Label, SegmentedControl, Text } from '@primer/react';
import {
  Box,
  Card,
  Center,
  Cluster,
  Grid,
  HolyGrail,
  Masonry,
  Sidebar,
  Split,
  Stack,
  Switcher,
  type MasonryLayoutInfo,
} from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

/** A block standing for content. */
const Tile = ({ children, height, tone = 'accent' }: { children?: ReactNode; height?: number; tone?: 'accent' | 'success' | 'attention' | 'done' | 'neutral' }) => (
  <Box
    p={3}
    minHeight={height}
    bg={tone === 'neutral' ? 'canvas.subtle' : `${tone}.subtle`}
    border="1px solid"
    borderColor={tone === 'neutral' ? 'border.default' : `${tone}.muted`}
    borderRadius="medium"
    fontSize={1}
  >
    {children}
  </Box>
);

/** A frame to narrow: drag its bottom-right corner. */
const Resizable = ({ children, width = '100%' }: { children: ReactNode; width?: string | number }) => (
  <Box
    width={width}
    maxWidth="100%"
    minWidth={220}
    p={3}
    border="1px dashed"
    borderColor="border.default"
    borderRadius="medium"
    overflow="auto"
    resize="horizontal"
    aria-label="A frame to narrow: drag its corner"
  >
    {children}
  </Box>
);

const TONES = ['accent', 'success', 'attention', 'done'] as const;

/* ── Masonry ─────────────────────────────────────────────────────────── */

const WORDS =
  'An agent reads the request, picks its tools, runs them in a sandbox and answers with what it found. Each step is traced, each tool call is checked against the policy, and the result is kept for the next turn. A memory holds what matters between sessions. A trigger starts it again on a schedule or on an event.'.split(
    ' ',
  );

/** A text of `count` words, the same for the same `seed`. */
const words = (seed: number, count: number) => Array.from({ length: count }, (_, index) => WORDS[(seed * 7 + index) % WORDS.length]).join(' ');

/** A number in [0, 1), the same for the same `seed`. */
const noise = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const SPEC_KINDS = ['Agent', 'Skill', 'MCP Server', 'Memory', 'Trigger', 'Guardrail'];

/** A landscape as a picture file, so it loads like one. */
const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#4f8cc9"/><circle cx="300" cy="70" r="34" fill="#f2cc60"/><path d="M0 180 C80 130 140 150 200 175 S320 150 400 165 V260 H0Z" fill="#8957e5"/><path d="M0 215 C70 190 150 205 220 220 S340 195 400 205 V260 H0Z" fill="#3fb950"/></svg>',
)}`;

/** A picture that arrives after a moment, as one from the network does: the card grows when it is there. */
function LatePicture({ delay }: { delay: number }) {
  const [source, setSource] = useState<string>();
  useEffect(() => {
    const timer = window.setTimeout(() => setSource(PICTURE), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);
  return source ? (
    <img src={source} alt="A landscape: hills under a sun" style={{ display: 'block', width: '100%', height: 'auto' }} />
  ) : (
    <Text sx={{ color: 'fg.muted', fontSize: 0 }}>The picture is on its way…</Text>
  );
}

function SpecCard({ index, picture }: { index: number; picture?: boolean }) {
  const kind = SPEC_KINDS[index % SPEC_KINDS.length];
  return (
    <Card border shadow="small" p={3} display="grid" gap={2}>
      <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
        <Text sx={{ fontWeight: 'semibold' }}>
          {index + 1}. {kind}
        </Text>
        <Label variant={index % 3 === 0 ? 'accent' : 'secondary'}>{kind.toLowerCase()}</Label>
      </Box>
      {picture && <LatePicture delay={1500 + index * 300} />}
      <Text sx={{ color: 'fg.muted', fontSize: 1 }}>{words(index, 6 + Math.floor(noise(index + 1) * 44))}</Text>
    </Card>
  );
}

function MasonryCards() {
  const [opened, setOpened] = useState(false);
  return (
    <Resizable>
      <Masonry minColumnWidth={220} gap={3}>
        {Array.from({ length: 12 }, (_, index) =>
          index === 4 ? (
            <Card key={index} border shadow="small" p={3} display="grid" gap={2}>
              <Text sx={{ fontWeight: 'semibold' }}>5. A card that opens</Text>
              <Button size="small" aria-expanded={opened} onClick={() => setOpened(!opened)}>
                {opened ? 'Show less' : 'Show more'}
              </Button>
              {opened && <Text sx={{ color: 'fg.muted', fontSize: 1 }}>{words(3, 60)}</Text>}
            </Card>
          ) : (
            <SpecCard key={index} index={index} picture={index === 1 || index === 7} />
          ),
        )}
      </Masonry>
    </Resizable>
  );
}

function MasonryGroups() {
  const [query, setQuery] = useState<'all' | 'none'>('all');
  return (
    <Stack gap={3}>
      <SegmentedControl aria-label="What the search finds" size="small" onChange={index => setQuery(index === 0 ? 'all' : 'none')}>
        <SegmentedControl.Button selected={query === 'all'}>Some results</SegmentedControl.Button>
        <SegmentedControl.Button selected={query === 'none'}>No result</SegmentedControl.Button>
      </SegmentedControl>
      <Masonry columns={[1, 2, 3]} gap={3}>
        {query === 'all' && [0, 1, 2, 3].map(index => <SpecCard key={index} index={index} />)}
        {query === 'all' && (
          <Masonry.Item key="heading" span="full">
            <Text sx={{ fontWeight: 'semibold', color: 'fg.muted' }}>Disabled</Text>
          </Masonry.Item>
        )}
        {query === 'all' && [4, 5, 6].map(index => <SpecCard key={index} index={index} />)}
        {query === 'none' && (
          <Masonry.Item key="empty" span="full">
            <Card dashed shadow="none" p={4} textAlign="center" color="fg.muted">
              Nothing matches the search.
            </Card>
          </Masonry.Item>
        )}
      </Masonry>
    </Stack>
  );
}

const STRESS_COUNTS = [300, 600, 1200];

function MasonryStress() {
  const [count, setCount] = useState(STRESS_COUNTS[0]);
  const [seed, setSeed] = useState(1);
  const readout = useRef<HTMLSpanElement>(null);
  const worst = useRef(0);
  // Written straight into the page: a state here would render the cards again for a figure.
  const onLayout = (layout: MasonryLayoutInfo) => {
    worst.current = Math.max(worst.current, layout.duration);
    if (readout.current) {
      readout.current.textContent = `${layout.items} cards in ${layout.columns} columns · last layout ${layout.duration.toFixed(1)} ms (${layout.moved} moved) · slowest ${worst.current.toFixed(1)} ms`;
    }
  };
  const cards = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => (
        <Card key={index} border shadow="none" p={2} display="grid" gap={1}>
          <Text sx={{ fontWeight: 'semibold', fontSize: 1 }}>
            {index + 1}. {SPEC_KINDS[(index + seed) % SPEC_KINDS.length]}
          </Text>
          <Text sx={{ color: 'fg.muted', fontSize: 0 }}>{words(index + seed, 4 + Math.floor(noise(index * seed + 3) * 40))}</Text>
        </Card>
      )),
    [count, seed],
  );
  return (
    <Stack gap={3}>
      <Cluster gap={3}>
        <SegmentedControl aria-label="How many cards" size="small" onChange={index => { worst.current = 0; setCount(STRESS_COUNTS[index]); }}>
          {STRESS_COUNTS.map(one => (
            <SegmentedControl.Button key={one} selected={count === one}>
              {`${one} cards`}
            </SegmentedControl.Button>
          ))}
        </SegmentedControl>
        <Button size="small" onClick={() => { worst.current = 0; setSeed(seed + 1); }}>
          Other heights
        </Button>
        <Text aria-live="polite" sx={{ color: 'fg.muted', fontSize: 0, fontVariantNumeric: 'tabular-nums' }}>
          <span ref={readout} />
        </Text>
      </Cluster>
      <Resizable>
        <Box maxHeight={640} overflowY="auto">
          <Masonry minColumnWidth={180} gap={2} onLayout={onLayout}>
            {cards}
          </Masonry>
        </Box>
      </Resizable>
    </Stack>
  );
}

/* ── The page ────────────────────────────────────────────────────────── */

const EXAMPLES: Example[] = [
  {
    title: 'Stack',
    caption: 'Children one after the other with one gap: down the page, or along a line. The second is a column on a phone and a row from 768px.',
    code: `<Stack gap={2}>…</Stack>
<Stack direction={['vertical', null, 'horizontal']} gap={3} align="center">…</Stack>`,
    render: () => (
      <Stack gap={4}>
        <Stack gap={2}>
          <Tile>One</Tile>
          <Tile tone="success">Two</Tile>
          <Tile tone="attention">Three</Tile>
        </Stack>
        <Stack direction={['vertical', null, 'horizontal']} gap={3} align="center">
          <Tile>One</Tile>
          <Tile tone="success" height={80}>Two, taller</Tile>
          <Tile tone="attention">Three</Tile>
        </Stack>
      </Stack>
    ),
  },
  {
    title: 'Cluster',
    caption: 'Items of their own width on a line that wraps, the same gap along the line and between lines: tags, buttons, a card’s facts.',
    code: `<Cluster gap={2}>
  {tags.map(tag => <Label key={tag}>{tag}</Label>)}
</Cluster>`,
    render: () => (
      <Resizable width={420}>
        <Cluster gap={2}>
          {['agents', 'skills', 'mcp-servers', 'memories', 'triggers', 'guardrails', 'evals', 'benchmarks', 'outputs', 'models'].map(tag => (
            <Label key={tag}>{tag}</Label>
          ))}
        </Cluster>
      </Resizable>
    ),
  },
  {
    title: 'Center',
    caption: 'A column no wider than a measure, in the middle; the gutter stays outside the measure. `intrinsic` centres the children and their text too.',
    code: `<Center maxWidth={480} gutter={3}>…</Center>
<Center maxWidth={480} intrinsic>…</Center>`,
    render: () => (
      <Stack gap={3}>
        <Center maxWidth={480} gutter={3}>
          <Tile>A column of 480px at most, in the middle of the page.</Tile>
        </Center>
        <Center maxWidth={480} intrinsic>
          <Tile tone="success">Intrinsic</Tile>
          <Text sx={{ color: 'fg.muted', fontSize: 1, mt: 2 }}>Each child at its own width, centred.</Text>
        </Center>
      </Stack>
    ),
  },
  {
    title: 'Grid',
    caption: 'Equal columns: as many as fit with each at least a minimum width (the frame’s width decides — drag its corner), or a number of them, one per breakpoint.',
    code: `<Grid minColumnWidth={160} gap={3}>…</Grid>
<Grid columns={[1, 2, 4]} gap={2}>…</Grid>`,
    render: () => (
      <Stack gap={4}>
        <Resizable>
          <Grid minColumnWidth={160} gap={3}>
            {Array.from({ length: 6 }, (_, index) => (
              <Tile key={index} tone={TONES[index % TONES.length]}>{index + 1}</Tile>
            ))}
          </Grid>
        </Resizable>
        <Grid columns={[1, 2, 4]} gap={2}>
          {Array.from({ length: 8 }, (_, index) => (
            <Tile key={index} tone="neutral">{index + 1}</Tile>
          ))}
        </Grid>
      </Stack>
    ),
  },
  {
    title: 'Sidebar',
    caption: 'A side of a set width beside the content, which takes the rest. When the content would be narrower than its minimum, the two stack — no breakpoint: narrow the frame.',
    code: `<Sidebar aside={<Menu />} sideWidth={200} contentMin="60%" gap={3}>
  <Content />
</Sidebar>
<Sidebar side="end" aside={<Facts />}>…</Sidebar>`,
    render: () => (
      <Stack gap={4}>
        <Resizable>
          <Sidebar aside={<Tile tone="done" height={120}>Side, 200px</Tile>} sideWidth={200} contentMin="60%" gap={3}>
            <Tile height={120}>Content: the rest, 60% of the frame at least.</Tile>
          </Sidebar>
        </Resizable>
        <Resizable>
          <Sidebar side="end" aside={<Tile tone="done">Side at the end</Tile>} sideWidth={180} gap={3}>
            <Tile>Content</Tile>
          </Sidebar>
        </Resizable>
      </Stack>
    ),
  },
  {
    title: 'Split',
    caption: 'Two panes sharing the width by a ratio, one above the other when what holds them is under a width.',
    code: `<Split ratio={[2, 1]} collapseBelow={480} gap={3}>
  <Editor />
  <Preview />
</Split>`,
    render: () => (
      <Resizable>
        <Split ratio={[2, 1]} collapseBelow={480} gap={3}>
          <Tile height={100}>Two thirds</Tile>
          <Tile tone="attention" height={100}>One third</Tile>
        </Split>
      </Resizable>
    ),
  },
  {
    title: 'Switcher',
    caption: 'A row of equal shares or a column, never something between: all the children switch together under the threshold. With more children than `limit`, a column at any width.',
    code: `<Switcher threshold={520} gap={3}>…</Switcher>
<Switcher threshold={520} limit={3}>…four children: stacked…</Switcher>`,
    render: () => (
      <Stack gap={4}>
        <Resizable>
          <Switcher threshold={520} gap={3}>
            <Tile>Plan</Tile>
            <Tile tone="success">Build</Tile>
            <Tile tone="attention">Ship</Tile>
          </Switcher>
        </Resizable>
        <Switcher threshold={520} limit={3} gap={2}>
          {['One', 'Two', 'Three', 'Four'].map(name => (
            <Tile key={name} tone="neutral">{name}: over the limit of three</Tile>
          ))}
        </Switcher>
      </Stack>
    ),
  },
  {
    title: 'Holy Grail',
    caption: 'A header, a footer, and between them the content with a side on its left, its right or both; the content takes the height the others leave. One column, in the order of the page, when what holds it is under a width.',
    code: `<HolyGrail
  header={<Header />} footer={<Footer />}
  left={<Menu />} right={<Facts />}
  leftWidth={160} rightWidth={160} collapseBelow={640}
  minHeight={320}
>
  <Content />
</HolyGrail>`,
    render: () => (
      <Resizable>
        <HolyGrail
          header={<Tile tone="neutral">Header</Tile>}
          footer={<Tile tone="neutral">Footer</Tile>}
          left={<Tile tone="done" height={60}>Left</Tile>}
          right={<Tile tone="attention" height={60}>Right</Tile>}
          leftWidth={160}
          rightWidth={160}
          collapseBelow={640}
          gap={2}
          minHeight={320}
        >
          <Box height="100%" display="grid">
            <Tile>Content: what is left of the width and of the height.</Tile>
          </Box>
        </HolyGrail>
      </Resizable>
    ),
  },
  {
    title: 'Masonry: cards of unequal heights',
    caption:
      'Each card goes to the top of the shortest column, so no row waits for its tallest card, and the numbers still read down the page, left to right — which is the order the Tab key follows. Two pictures arrive late and one card opens: the others make room. Narrow the frame: the columns are counted from its width.',
    code: `<Masonry minColumnWidth={220} gap={3}>
  {specs.map(spec => (
    <Card key={spec.id} border shadow="small" p={3}>…</Card>
  ))}
</Masonry>`,
    render: () => <MasonryCards />,
  },
  {
    title: 'Masonry: columns per breakpoint, and an item across them all',
    caption: 'One, two or three columns by the width of the screen. `Masonry.Item span="full"` takes the whole width under what is before it: a heading between two groups, or what a search with no result says.',
    code: `<Masonry columns={[1, 2, 3]} gap={3}>
  {enabled.map(spec => <SpecCard key={spec.id} spec={spec} />)}
  <Masonry.Item span="full">Disabled</Masonry.Item>
  {disabled.map(spec => <SpecCard key={spec.id} spec={spec} />)}
</Masonry>`,
    render: () => <MasonryGroups />,
  },
  {
    title: 'Masonry: hundreds of cards',
    caption:
      'Up to 1200 cards. The time of each layout is beside the buttons: change the heights, narrow the frame, resize the window. One layout per frame, heights read once, and only the cards that move are written.',
    code: `<Masonry minColumnWidth={180} gap={2} onLayout={layout => show(layout.duration)}>
  {cards}
</Masonry>`,
    render: () => <MasonryStress />,
  },
];

export function LayoutDemo() {
  return <Examples examples={EXAMPLES} />;
}
