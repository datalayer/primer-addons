/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * The gallery's Split Button: a main part that runs the current choice and a
 * caret that opens the menu of choices. Each example says what it shows, the
 * line under it what the last press did, and the code that draws it.
 */

import type { ReactNode } from 'react';
import { useState } from 'react';
import { Heading, Text } from '@primer/react';
import {
  CopyIcon,
  LinkIcon,
  MarkdownIcon,
  PencilIcon,
  TrashIcon,
} from '@primer/octicons-react';
import { Box, SplitButton, type SplitButtonOption } from '@datalayer/primer-addons';
import { ExampleCode } from './BoxDemo';

/** An eraser, which octicons lack: a rubber tilted on its edge. */
const EraserIcon = () => (
  <svg width={16} height={16} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M9.06 1.94a1.5 1.5 0 0 1 2.12 0l2.88 2.88a1.5 1.5 0 0 1 0 2.12L8.5 12.5H14a.75.75 0 0 1 0 1.5H5.56a1.5 1.5 0 0 1-1.06-.44l-2.56-2.56a1.5 1.5 0 0 1 0-2.12Zm1.06 1.06L6.56 6.56l3.88 3.88L13 7.88a.5.5 0 0 0 0-.7L10.82 3a.5.5 0 0 0-.7 0ZM5.5 7.62 3 10.12a.5.5 0 0 0 0 .7l2.56 2.56a.5.5 0 0 0 .35.12h.52l2.95-2.94Z" />
  </svg>
);

const Said = ({ children }: { children: ReactNode }) => (
  <Text as="p" sx={{ color: 'fg.muted', fontSize: 0, m: 0, mt: 2 }} aria-live="polite">
    {children}
  </Text>
);

const COPY: SplitButtonOption[] = [
  { value: 'text', label: 'Copy', icon: CopyIcon, description: 'The text as it reads' },
  { value: 'markdown', label: 'Copy as Markdown', icon: MarkdownIcon, description: 'With its headings and links' },
  { value: 'link', label: 'Copy link', icon: LinkIcon, description: 'The address of this page' },
];

/** What each choice copies: this page's title, as Markdown, or its address. */
const copyText = (value: string): string => {
  const title = document.title || 'Primer Addons';
  const href = window.location.href;
  return value === 'markdown' ? `[${title}](${href})` : value === 'link' ? href : title;
};

function CopyExample() {
  const [said, setSaid] = useState('Nothing copied yet.');
  return (
    <>
      <SplitButton
        aria-label="Copy"
        menuLabel="Copy options"
        options={COPY}
        onRun={value => {
          const copied = copyText(value);
          navigator.clipboard
            ?.writeText(copied)
            .then(() => setSaid(`Copied: ${copied}`))
            .catch(() => setSaid(`Could not copy: ${copied}`));
        }}
        onChange={value => setSaid(`Chosen: ${COPY.find(option => option.value === value)?.label}, the main part now runs it.`)}
      />
      <Said>{said}</Said>
    </>
  );
}

const COLOURS = [
  { value: 'red', label: 'Red', css: 'var(--fgColor-danger, #d1242f)' },
  { value: 'blue', label: 'Blue', css: 'var(--fgColor-accent, #0969da)' },
  { value: 'green', label: 'Green', css: 'var(--fgColor-success, #1a7f37)' },
];

const Swatch = ({ css }: { css: string }) => (
  <Box as="span" display="inline-block" width={12} height={12} borderRadius="50%" sx={{ bg: css }} />
);

function ToolExample() {
  const [tool, setTool] = useState('pencil');
  const [on, setOn] = useState(false);
  const [colour, setColour] = useState('red');
  const [said, setSaid] = useState('Off.');
  const options: SplitButtonOption[] = [
    { value: 'pencil', label: 'Pencil', icon: PencilIcon },
    { value: 'eraser', label: 'Eraser', icon: EraserIcon },
    ...COLOURS.map(each => ({
      value: each.value,
      label: each.label,
      leadingVisual: <Swatch css={each.css} />,
      action: true,
      selected: colour === each.value,
      group: 'Colour',
    })),
    { value: 'clear', label: 'Clear', icon: TrashIcon, action: true, variant: 'danger' as const, group: 'Clear' },
  ];
  return (
    <>
      <SplitButton
        aria-label="Drawing"
        menuLabel="Drawing tools"
        options={options}
        value={tool}
        pressed={on}
        variant={on ? 'primary' : 'default'}
        onRun={value => {
          setOn(!on);
          setSaid(on ? 'Off.' : `${value === 'pencil' ? 'Pencil' : 'Eraser'} on.`);
        }}
        onChange={value => {
          setTool(value);
          setOn(true);
          setSaid(`${value === 'pencil' ? 'Pencil' : 'Eraser'} on.`);
        }}
        onSelect={value => {
          if (value === 'clear') {
            setSaid('Cleared.');
            return;
          }
          setColour(value);
          setSaid(`Colour: ${value}.`);
        }}
      />
      <Said>{said}</Said>
    </>
  );
}

const EXAMPLES: { title: string; caption: string; code: string; render: () => ReactNode }[] = [
  {
    title: 'Run the current choice',
    caption:
      'The main part runs the current choice; the caret opens the menu. A choice picked becomes the current one: the main part says it and runs it from then on. Enter or Space on either part, the arrows in the menu, Escape closes it.',
    code: `<SplitButton
  aria-label="Copy"
  menuLabel="Copy options"
  options={[
    { value: 'text', label: 'Copy', icon: CopyIcon },
    { value: 'markdown', label: 'Copy as Markdown', icon: MarkdownIcon },
    { value: 'link', label: 'Copy link', icon: LinkIcon },
  ]}
  onRun={copy}
/>`,
    render: () => <CopyExample />,
  },
  {
    title: 'A tool that is on or off, with actions',
    caption:
      'pressed makes the main part a toggle; value holds the current tool in the host. Options marked action run at once (onSelect) and leave the tool as it is; group puts them in a titled section, selected marks the one in use.',
    code: `<SplitButton
  aria-label="Drawing"
  options={[
    { value: 'pencil', label: 'Pencil', icon: PencilIcon },
    { value: 'eraser', label: 'Eraser', icon: EraserIcon },
    { value: 'red', label: 'Red', action: true, selected, group: 'Colour' },
    { value: 'clear', label: 'Clear', action: true, variant: 'danger', group: 'Clear' },
  ]}
  value={tool}
  pressed={on}
  onRun={() => setOn(!on)}
  onChange={tool => { setTool(tool); setOn(true); }}
  onSelect={act}
/>`,
    render: () => <ToolExample />,
  },
  {
    title: 'Sizes and variants',
    caption: 'size and variant are the Button’s, on both parts.',
    code: `<SplitButton size="small" options={options} />
<SplitButton variant="primary" options={options} />
<SplitButton size="large" options={options} />`,
    render: () => (
      <Box display="flex" flexWrap="wrap" alignItems="center" gap={3}>
        <SplitButton size="small" aria-label="Copy" menuLabel="Copy options" options={COPY} />
        <SplitButton variant="primary" aria-label="Copy" menuLabel="Copy options" options={COPY} />
        <SplitButton size="large" aria-label="Copy" menuLabel="Copy options" options={COPY} />
        <SplitButton disabled aria-label="Copy" menuLabel="Copy options" options={COPY} />
      </Box>
    ),
  },
];

export function SplitButtonDemo() {
  return (
    <Box display="grid" gap={4}>
      {EXAMPLES.map(example => (
        <Box key={example.title} display="grid" gap={2}>
          <Heading as="h3" sx={{ fontSize: 2, m: 0 }}>{example.title}</Heading>
          <Text as="p" sx={{ color: 'fg.muted', fontSize: 1, m: 0 }}>{example.caption}</Text>
          <Box p={3} border="1px solid" borderColor="border.default" borderRadius="card">
            {example.render()}
          </Box>
          <ExampleCode code={example.code} />
        </Box>
      ))}
    </Box>
  );
}
