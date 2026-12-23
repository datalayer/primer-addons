/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Label, SegmentedControl, Text } from '@primer/react';
import { Box, CollapsibleCard, CollapsibleCardGroup, FilterField, matchesFilter, type CollapsibleCardRow } from '../..';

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

const meta = {
  title: 'Components/CollapsibleCard',
  component: CollapsibleCard,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof CollapsibleCard>;

export default meta;

type Story = StoryObj<typeof meta>;

const Frame = ({ children }: { children: React.ReactNode }) => (
  <Box p={3} bg="canvas.default" maxWidth={880}>
    {children}
  </Box>
);

/** A card that folds: a title, a muted word beside it, what reads at a glance at the right. */
export const Default: Story = {
  args: { title: 'GitHub', meta: '64 tools', description: 'The tools the GitHub server brings.' },
  render: args => (
    <Frame>
      <CollapsibleCard {...args} trailing={<Label variant="success">connected</Label>}>
        <Text sx={{ fontSize: 1 }}>The body, shown while the card is open.</Text>
      </CollapsibleCard>
    </Frame>
  ),
};

/** `rows` and `filter`: a field at the top of the body keeps the rows that have every word typed. */
export const FilteredRows: Story = {
  args: { title: 'Odoo' },
  render: () => (
    <Frame>
      <CollapsibleCard
        title="Odoo"
        meta="80 tools"
        defaultOpen
        bodyPadding={0}
        rows={rowsOf(toolsOf('odoo', 80))}
        filter={{ label: 'Find a tool of Odoo', empty: 'No tool of Odoo matches.' }}
      />
    </Frame>
  ),
};

/**
 * `CollapsibleCardGroup`: one field above many cards. Type `invoices`, `slack send` or a server's name: the cards
 * that match open with the rows kept, the others leave, and the field counts the rows kept. A long card has its
 * own field too (`filter={{ from: 20 }}`).
 */
export const FilteredGroup: Story = {
  args: { title: 'Tools' },
  render: () => (
    <Frame>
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
    </Frame>
  ),
};

/** The host holds what is typed, and puts its own controls beside the field (`toolbar`). */
export const GroupWithToolbar: Story = {
  args: { title: 'Tools' },
  render: () => {
    const Held = () => {
      const [typed, setTyped] = useState('delete');
      const [only, setOnly] = useState<'all' | 'read' | 'write'>('all');
      return (
        <CollapsibleCardGroup
          filter={{ label: 'Find a tool', value: typed, onChange: setTyped, empty: 'No tool matches.' }}
          toolbar={
            <SegmentedControl aria-label="Which tools" size="small" onChange={index => setOnly((['all', 'read', 'write'] as const)[index])}>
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
    };
    return (
      <Frame>
        <Held />
      </Frame>
    );
  },
};

/** `FilterField` alone, over a list that is not folded: the host filters with `matchesFilter`. */
export const FieldAlone: Story = {
  args: { title: 'Field' },
  render: () => {
    const tools = toolsOf('drive', 24);
    const Held = () => {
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
    };
    return (
      <Frame>
        <Held />
      </Frame>
    );
  },
};
