/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Box } from "../box/Box";
import { useCollaboratorColors } from "../appearance/CollaboratorPalette";
import {
  CollaboratorCursorLabel,
  Collaborators,
  type Collaborator,
} from "../..";

/** A portrait drawn inline, so the story needs no network. */
const PORTRAIT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#ddf4ff"/><circle cx="32" cy="26" r="12" fill="#0969da"/><rect x="12" y="42" width="40" height="26" rx="13" fill="#0969da"/></svg>',
  );

const PEOPLE: Omit<Collaborator, "color">[] = [
  { id: "u1", name: "Ada Lovelace", detail: "Slide 3", avatarUrl: PORTRAIT },
  { id: "u2", name: "Grace Hopper", detail: "Sheet1!B2:C4" },
  { id: "u3", name: "Alan Turing", detail: "Cell 5", focused: false },
  { id: "u4", name: "Katherine Johnson", detail: "Slide 7" },
  { id: "u5", name: "Edsger Dijkstra" },
  { id: "u6", name: "Barbara Liskov", detail: "Cell 12", focused: false },
  { id: "u7", name: "Donald Knuth", detail: "Sheet2!A1" },
  { id: "u8", name: "Margaret Hamilton", detail: "Slide 1" },
];

/** The people above, each in a colour of the theme that is on. */
const usePeople = (count: number): Collaborator[] => {
  const colors = useCollaboratorColors();
  return PEOPLE.slice(0, count).map((person, index) => ({
    ...person,
    color: colors[index % colors.length],
  }));
};

type StoryArgs = {
  count: number;
  max: number;
  size: number;
  loading: boolean;
};

const Stack = ({
  count,
  selectable = false,
  ...props
}: StoryArgs & { selectable?: boolean }) => {
  const people = usePeople(count);
  const [selected, setSelected] = useState<string>();
  return (
    <Box p={4} bg="canvas.default" display="grid" gap={3} justifyItems="start">
      <Collaborators
        {...props}
        collaborators={people}
        onSelect={
          selectable
            ? (collaborator) =>
                setSelected(
                  `${collaborator.name}${collaborator.detail ? `, ${collaborator.detail}` : ""}`,
                )
            : undefined
        }
      />
      {selectable ? (
        <Box as="span" fontSize={0} color="fg.muted">
          {selected ? `Jumped to ${selected}` : "Press an avatar to jump to it"}
        </Box>
      ) : null}
    </Box>
  );
};

const meta = {
  title: "Components/Collaborators",
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    count: { control: { type: "range", min: 0, max: PEOPLE.length, step: 1 } },
    max: { control: { type: "range", min: 0, max: PEOPLE.length, step: 1 } },
    size: { control: { type: "range", min: 16, max: 48, step: 4 } },
  },
  args: {
    count: 4,
    max: 5,
    size: 24,
    loading: false,
  },
  render: (args) => <Stack {...args} />,
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Who is here: ringed in their colour, dimmed when they look elsewhere. */
export const Default: Story = {};

/** Past `max`, a chip that opens the list of the rest. */
export const Overflow: Story = {
  args: { count: PEOPLE.length, max: 4 },
};

/** With `onSelect`, avatars and the rows of the rest are buttons. */
export const Selectable: Story = {
  args: { count: PEOPLE.length, max: 4 },
  render: (args) => <Stack {...args} selectable />,
};

/** Presence not known yet. */
export const Loading: Story = {
  args: { count: 0, loading: true },
};

/** Larger, as on a page header. */
export const Large: Story = {
  args: { count: 6, size: 40 },
};

/**
 * Presence ticks: one person moves every second, the others are handed over
 * again unchanged, in new objects. Only the one who moved is redrawn.
 */
export const Ticking: Story = {
  render: (args) => {
    const Ticker = () => {
      const people = usePeople(args.count);
      const [tick, setTick] = useState(0);
      useEffect(() => {
        const timer = window.setInterval(() => setTick((value) => value + 1), 1000);
        return () => window.clearInterval(timer);
      }, []);
      const moving = people.map((person, index) =>
        index === 0
          ? { ...person, detail: `Slide ${(tick % 9) + 1}` }
          : { ...person },
      );
      return (
        <Box p={4} bg="canvas.default">
          <Collaborators collaborators={moving} max={args.max} size={args.size} />
        </Box>
      );
    };
    return <Ticker />;
  },
};

/** The flag an editor puts at a remote cursor or a selected cell. */
export const CursorLabels: Story = {
  args: { count: 5 },
  render: (args) => {
    const Labels = () => {
      const people = usePeople(args.count);
      return (
        <Box p={4} bg="canvas.default" display="flex" flexWrap="wrap" gap={3}>
          {people.map((person) => (
            <CollaboratorCursorLabel
              key={person.id}
              name={person.name}
              color={person.color}
            />
          ))}
        </Box>
      );
    };
    return <Labels />;
  },
};
