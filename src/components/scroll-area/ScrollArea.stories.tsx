/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import type { Meta, StoryObj } from "@storybook/react";
import { Box, SCROLLBAR_CLASS, ScrollArea, ScrollbarStyles, scrollbarSx } from "../..";

const lines = Array.from({ length: 40 }, (_, i) => `Line ${i + 1}: the discreet scrollbar, in the theme's colours.`);

const meta = {
  title: "Components/ScrollArea",
  component: ScrollArea,
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollArea>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A `ScrollArea`: a Box that scrolls vertically, with the scrollbar. */
export const Default: Story = {
  render: () => (
    <ScrollArea height={200} width={360} p={2} border="1px solid" borderColor="border.default" borderRadius={2}>
      {lines.map(line => (
        <Box key={line} py={1}>
          {line}
        </Box>
      ))}
    </ScrollArea>
  ),
};

/** `scrollbarSx` on an element that scrolls both ways. */
export const Sx: Story = {
  render: () => (
    <Box
      height={200}
      width={360}
      p={2}
      border="1px solid"
      borderColor="border.default"
      borderRadius={2}
      sx={{ overflow: "auto", whiteSpace: "nowrap", ...scrollbarSx }}
    >
      {lines.map(line => (
        <Box key={line} py={1}>
          {line} {line}
        </Box>
      ))}
    </Box>
  ),
};

/** `SCROLLBAR_CLASS` on any element, with `ScrollbarStyles` rendered once. */
export const ClassName: Story = {
  render: () => (
    <>
      <ScrollbarStyles />
      <pre className={SCROLLBAR_CLASS} style={{ height: 160, width: 360, overflow: "auto", margin: 0 }}>
        {lines.map(line => `${line} ${line}`).join("\n")}
      </pre>
    </>
  ),
};
