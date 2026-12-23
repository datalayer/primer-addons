/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The gallery's CollapsibleCard: the card that folds, its filter over a long
 * list of rows, and a group of cards under one filter. Every colour and
 * corner is the theme's.
 */

import { useState, type ReactNode } from 'react';
import { Label, SegmentedControl, Text } from '@primer/react';
import {
  Box,
  CollapsibleCard,
  CollapsibleCardGroup,
  FilterField,
  matchesFilter,
  type CollapsibleCardRow,
} from '@datalayer/primer-addons';
import { ExampleCode } from './BoxDemo';

type Example = {
  title: string;
  /** What it shows, in plain words. */
  caption: string;
  code: string;
  render: () => ReactNode;
};

const VERBS = ['list', 'read', 'search', 'create', 'update', 'delete', 'send', 'export'] as const;
const THINGS = ['issues', 'pull requests', 'files', 'channels', 'messages', 'invoices', 'contacts', 'events', 'pages', 'runs'] as const;

type Tool = { name: string; says: string; writes: boolean };

/** A server's tools: a long list, as a connected server brings. */
const toolsOf = (server: string, count: number): Tool[] =>
  Array.from({ length: count }, (_, index) => {
    const verb = VERBS[index % VERBS.length];
    const thing = THINGS[Math.floor(index / VERBS.length) % THINGS.length];
    return {
      name: `${server}_${verb}_${thing.replace(/ /g, '_')}`,
      says: `${verb[0].toUpperCase()}${verb.slice(1)} ${thing} on ${server}.`,
      writes: !['list', 'read', 'search'].includes(verb),
    };
  });

const rowsOf = (tools: Tool[]): CollapsibleCardRow[] =>
  tools.map(tool => ({
    key: tool.name,
    text: `${tool.name} ${tool.says} ${tool.writes ? 'write' : 'read'}`,
    content: (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        gap={3}
        px={3}
        py={2}
        borderTopWidth={1}
        borderTopStyle="solid"
        borderTopColor="border.muted"
      >
        <Box minWidth={0}>
          <Text sx={{ fontFamily: 'mono', fontSize: 1, display: 'block' }}>{tool.name}</Text>
          <Text sx={{ fontSize: 0, color: 'fg.muted' }}>{tool.says}</Text>
        </Box>
        <Label variant={tool.writes ? 'attention' : 'secondary'}>{tool.writes ? 'write' : 'read'}</Label>
      </Box>
    ),
  }));

const SERVERS = [
  { name: 'GitHub', id: 'github', count: 64 },
  { name: 'Slack', id: 'slack', count: 38 },
  { name: 'Odoo', id: 'odoo', count: 80 },
  { name: 'Calendar', id: 'calendar', count: 12 },
  { name: 'Drive', id: 'drive', count: 24 },
  { name: 'Notion', id: 'notion', count: 30 },
];

const KINDS = ['all', 'read', 'write'] as const;

function HeldGroup() {
  const [typed, setTyped] = useState('delete');
  const [only, setOnly] = useState<(typeof KINDS)[number]>('all');
  return (
    <CollapsibleCardGroup
      filter={{ label: 'Find a tool', value: typed, onChange: setTyped, empty: 'No tool matches.' }}
      toolbar={
        <SegmentedControl aria-label="Which tools" size="small" onChange={index => setOnly(KINDS[index])}>
          <SegmentedControl.Button selected={only === 'all'}>All</SegmentedControl.Button>
          <SegmentedControl.Button selected={only === 'read'}>Read</SegmentedControl.Button>
          <SegmentedControl.Button selected={only === 'write'}>Write</SegmentedControl.Button>
        </SegmentedControl>
      }
    >
      {SERVERS.map(server => {
        const tools = toolsOf(server.id, server.count).filter(tool => only === 'all' || tool.writes === (only === 'write'));
        return <CollapsibleCard key={server.id} title={server.name} meta={`${tools.length} tools`} bodyPadding={0} rows={rowsOf(tools)} />;
      })}
    </CollapsibleCardGroup>
  );
}

function FieldAlone() {
  const tools = toolsOf('drive', 24);
  const [typed, setTyped] = useState('');
  const kept = tools.filter(tool => matchesFilter(`${tool.name} ${tool.says}`, typed));
  return (
    <Box display="grid" gap={3}>
      <FilterField label="Find a tool" value={typed} onChange={setTyped} count={kept.length} total={tools.length} />
      <Box as="ul" m={0} pl={3}>
        {kept.map(tool => (
          <li key={tool.name}>
            <Text sx={{ fontFamily: 'mono', fontSize: 1 }}>{tool.name}</Text>
          </li>
        ))}
      </Box>
    </Box>
  );
}

const EXAMPLES: Example[] = [
  {
    title: 'A card that folds',
    caption:
      'A header button with a chevron, and a body shown while it is open. `meta` sits beside the title, `trailing` at the right end, `description` under the title; `disabled` when there is nothing to open.',
    code: `<CollapsibleCard title="GitHub" meta="64 tools" description="The tools the GitHub server brings."
  trailing={<Label variant="success">connected</Label>}>
  The body, shown while the card is open.
</CollapsibleCard>
<CollapsibleCard title="Empty" meta="0 tools" disabled />`,
    render: () => (
      <Box display="grid" gap={3}>
        <CollapsibleCard
          title="GitHub"
          meta="64 tools"
          description="The tools the GitHub server brings."
          trailing={<Label variant="success">connected</Label>}
        >
          <Text sx={{ fontSize: 1 }}>The body, shown while the card is open.</Text>
        </CollapsibleCard>
        <CollapsibleCard title="Empty" meta="0 tools" disabled />
      </Box>
    ),
  },
  {
    title: 'A filter over a long body',
    caption:
      'Give the card its `rows`, each with the text it is found by, and `filter`: a field at the top of the body keeps the rows that have every word typed, says how many (`10 of 80`), and is cleared by its cross or by Escape. Try `invoices`, then `delete invoices`, then something no tool has.',
    code: `<CollapsibleCard title="Odoo" meta="80 tools" defaultOpen bodyPadding={0}
  rows={tools.map(tool => ({ key: tool.name, text: \`\${tool.name} \${tool.says}\`, content: <ToolRow tool={tool} /> }))}
  filter={{ label: 'Find a tool of Odoo', empty: 'No tool of Odoo matches.' }}
/>`,
    render: () => (
      <CollapsibleCard
        title="Odoo"
        meta="80 tools"
        defaultOpen
        bodyPadding={0}
        rows={rowsOf(toolsOf('odoo', 80))}
        filter={{ label: 'Find a tool of Odoo', empty: 'No tool of Odoo matches.' }}
      />
    ),
  },
  {
    title: 'One filter above many cards',
    caption:
      '`CollapsibleCardGroup` puts one field above the cards (248 tools on six servers here). Each card keeps the rows that match, all of them when the filter names the card itself (`slack`); a card with none is not drawn, the cards that match open, and the field counts the rows kept. A long card keeps its own field too (`from: 20` rows).',
    code: `<CollapsibleCardGroup filter={{ label: 'Find a tool', empty: 'No tool matches.' }}>
  {servers.map(server => (
    <CollapsibleCard key={server.id} title={server.name} meta={\`\${server.count} tools\`} bodyPadding={0}
      rows={rowsOf(server.tools)}
      filter={{ label: \`Find a tool of \${server.name}\`, from: 20 }}
    />
  ))}
</CollapsibleCardGroup>`,
    render: () => (
      <CollapsibleCardGroup filter={{ label: 'Find a tool', empty: 'No tool matches.' }}>
        {SERVERS.map(server => (
          <CollapsibleCard
            key={server.id}
            title={server.name}
            meta={`${server.count} tools`}
            bodyPadding={0}
            rows={rowsOf(toolsOf(server.id, server.count))}
            filter={{ label: `Find a tool of ${server.name}`, from: 20 }}
          />
        ))}
      </CollapsibleCardGroup>
    ),
  },
  {
    title: 'The host holds the filter',
    caption:
      'The filter is controlled (`value`, `onChange`) or keeps what is typed itself (`defaultValue`). `toolbar` puts the host\'s own controls beside the field: here a switch that narrows the rows before the filter reads them.',
    code: `const [typed, setTyped] = useState('delete');
<CollapsibleCardGroup
  filter={{ label: 'Find a tool', value: typed, onChange: setTyped, empty: 'No tool matches.' }}
  toolbar={<SegmentedControl aria-label="Which tools">…</SegmentedControl>}
>
  …
</CollapsibleCardGroup>`,
    render: () => <HeldGroup />,
  },
  {
    title: 'The field alone',
    caption:
      '`FilterField` over a list that is not folded: the host filters with `matchesFilter` and gives the field its `count` and `total`.',
    code: `const kept = tools.filter(tool => matchesFilter(\`\${tool.name} \${tool.says}\`, typed));
<FilterField label="Find a tool" value={typed} onChange={setTyped} count={kept.length} total={tools.length} />`,
    render: () => <FieldAlone />,
  },
];

export function CollapsibleCardDemo() {
  return (
    <Box display="grid" gap={4}>
      {EXAMPLES.map(example => (
        <Box as="section" key={example.title} aria-label={example.title} display="grid" gap={2}>
          <Box as="h3" m={0} fontSize={2} fontWeight="semibold">
            {example.title}
          </Box>
          <Box as="p" m={0} color="fg.muted" fontSize={1}>
            {example.caption}
          </Box>
          <Box p={3} border="1px solid" borderColor="border.default" borderRadius="card">
            {example.render()}
          </Box>
          <ExampleCode code={example.code} />
        </Box>
      ))}
    </Box>
  );
}
