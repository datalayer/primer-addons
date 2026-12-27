/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * Collaborators under the selected theme: the stack, the chip of the rest,
 * avatars as buttons, the placeholders, and the cursor flag.
 */

import { useState, type ReactNode } from 'react';
import {
  Box,
  CollaboratorCursorLabel,
  Collaborators,
  useCollaboratorColors,
  type Collaborator,
} from '@datalayer/primer-addons';

const PEOPLE: Omit<Collaborator, 'color'>[] = [
  { id: 'u1', name: 'Ada Lovelace', detail: 'Slide 3' },
  { id: 'u2', name: 'Grace Hopper', detail: 'Sheet1!B2:C4' },
  { id: 'u3', name: 'Alan Turing', detail: 'Cell 5', focused: false },
  { id: 'u4', name: 'Katherine Johnson', detail: 'Slide 7' },
  { id: 'u5', name: 'Edsger Dijkstra' },
  { id: 'u6', name: 'Barbara Liskov', detail: 'Cell 12', focused: false },
  { id: 'u7', name: 'Donald Knuth', detail: 'Sheet2!A1' },
];

const Row = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box as="section" aria-label={title} display="grid" gap={2}>
    <Box as="h3" m={0} fontSize={2} fontWeight="semibold">
      {title}
    </Box>
    <Box display="flex" flexWrap="wrap" alignItems="center" gap={3} p={3} border="1px solid" borderColor="border.default" borderRadius="card">
      {children}
    </Box>
  </Box>
);

export function CollaboratorsDemo() {
  const colors = useCollaboratorColors();
  const people: Collaborator[] = PEOPLE.map((person, index) => ({ ...person, color: colors[index % colors.length] }));
  const [selected, setSelected] = useState<string>();
  return (
    <Box display="grid" gap={4}>
      <Row title="Who is here: ringed in their colour, dimmed when they look elsewhere">
        <Collaborators collaborators={people.slice(0, 4)} />
      </Row>
      <Row title="Past max, a chip that opens the list of the rest">
        <Collaborators collaborators={people} max={4} />
      </Row>
      <Row title="With onSelect, avatars are buttons">
        <Collaborators
          collaborators={people}
          max={4}
          size={32}
          onSelect={collaborator => setSelected(collaborator.detail ? `${collaborator.name}, ${collaborator.detail}` : collaborator.name)}
        />
        <Box as="span" fontSize={0} color="fg.muted">
          {selected ? `Jumped to ${selected}` : 'Press an avatar to jump to it'}
        </Box>
      </Row>
      <Row title="Presence not known yet">
        <Collaborators collaborators={[]} loading />
      </Row>
      <Row title="The flag an editor puts at a remote cursor or a selected cell">
        {people.slice(0, 5).map(person => (
          <CollaboratorCursorLabel key={person.id} name={person.name} color={person.color} />
        ))}
      </Row>
    </Box>
  );
}
