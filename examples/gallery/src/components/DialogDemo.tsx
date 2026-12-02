/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

/**
 * primer-addons' Dialog: a picture opened large on the frosted backdrop (the
 * page blurred and dimmed under it), a chooser on the same backdrop, the dim
 * one, and Primer's own Dialog beside them. Escape, a press outside and the
 * close button close each; the focus stays inside while it is open.
 */

import { useId, useState, type ReactNode } from 'react';
import { Button, Dialog as PrimerDialog, Heading, IconButton, Text } from '@primer/react';
import { XIcon } from '@primer/octicons-react';
import { Box, Card, Dialog, type DialogBackdrop } from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

/** A landscape in the theme's colours: the picture the examples open. */
function Landscape({ label }: { label?: string }) {
  return (
    <svg
      viewBox="0 0 1600 900"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      {/* Emphasis colours only: they are opaque in every theme, so the page does not show through. */}
      <rect width="1600" height="900" fill="var(--bgColor-accent-emphasis)" />
      <circle cx="1180" cy="250" r="110" fill="var(--bgColor-attention-emphasis)" />
      <path d="M0 620 C 300 470 520 520 760 600 S 1250 520 1600 560 V900 H0 Z" fill="var(--bgColor-done-emphasis)" />
      <path d="M0 720 C 260 640 560 700 860 740 S 1350 660 1600 700 V900 H0 Z" fill="var(--bgColor-success-emphasis)" />
      <path d="M0 820 C 400 770 900 830 1600 790 V900 H0 Z" fill="var(--bgColor-emphasis)" />
    </svg>
  );
}

function PictureLarge() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Box
        as="button"
        type="button"
        aria-label="Show the landscape large"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        width={220}
        p={0}
        border={0}
        borderRadius="12px"
        overflow="hidden"
        cursor="zoom-in"
        bg="transparent"
      >
        <Landscape />
      </Box>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        backdrop="frosted"
        width="min(1040px, 100%)"
        padding="none"
        aria-label="A landscape"
      >
        <Box position="absolute" top={2} right={2}>
          <IconButton icon={XIcon} aria-label="Close" onClick={() => setOpen(false)} />
        </Box>
        <Landscape label="A landscape: hills under a sun" />
      </Dialog>
    </>
  );
}

function Chooser({ backdrop, opener }: { backdrop: DialogBackdrop; opener: string }) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{opener}</Button>
      <Dialog
        open={open}
        onClose={close}
        backdrop={backdrop}
        width="min(820px, 100%)"
        aria-labelledby={headingId}
      >
        <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={3} mb={3}>
          <Box>
            <Heading as="h2" id={headingId} sx={{ fontSize: 4, m: 0 }}>
              Choose a notebook
            </Heading>
            <Text as="p" sx={{ color: 'fg.muted', m: 0, mt: 1 }}>
              Each one opens where you left it.
            </Text>
          </Box>
          <IconButton icon={XIcon} aria-label="Close" variant="invisible" onClick={close} />
        </Box>
        <Box display="grid" gridTemplateColumns={['1fr', 'repeat(2, 1fr)']} gap={3}>
          {['Titanic survival', 'Quarterly report', 'Launch deck', 'Churn model'].map(name => (
            <Card key={name} as="button" border shadow="none" interactive onClick={close} p={3}>
              <Text sx={{ fontWeight: 'semibold' }}>{name}</Text>
            </Card>
          ))}
        </Box>
      </Dialog>
    </>
  );
}

function PrimerOwn() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open Primer&apos;s dialog</Button>
      {open && (
        <PrimerDialog
          title="Primer's dialog"
          onClose={() => setOpen(false)}
          footerButtons={[{ buttonType: 'primary', content: 'Close', onClick: () => setOpen(false) }]}
        >
          Primer&apos;s own dialog, on its own backdrop, under the selected theme.
        </PrimerDialog>
      )}
    </>
  );
}

const show = (node: ReactNode) => () => <Row>{node}</Row>;

const EXAMPLES: Example[] = [
  {
    title: 'A picture, large, on a frosted backdrop',
    caption:
      'The picture opens large over the page, blurred and dimmed under it. Escape, a press outside or the close button closes it; padding="none" lets the picture run to the edges.',
    code: `<Dialog
  open={open}
  onClose={() => setOpen(false)}
  backdrop="frosted"
  width="min(1040px, 100%)"
  padding="none"
  aria-label="A landscape"
>
  <IconButton icon={XIcon} aria-label="Close" onClick={() => setOpen(false)} />
  <img src={picture} alt="A landscape" />
</Dialog>`,
    render: show(<PictureLarge />),
  },
  {
    title: 'A chooser, frosted',
    caption:
      'Named by its heading (aria-labelledby), the focus on its first control and kept inside (Tab wraps), given back on close. The agent chooser of agent-runtimes is drawn with it.',
    code: `<Dialog open={open} onClose={close} backdrop="frosted"
  width="min(820px, 100%)" aria-labelledby={headingId}>
  <Heading as="h2" id={headingId}>Choose a notebook</Heading>
  …
</Dialog>`,
    render: show(<Chooser backdrop="frosted" opener="Open a frosted chooser" />),
  },
  {
    title: 'Dim, without the blur',
    caption: 'backdrop="dim": the page only dimmed under it.',
    code: `<Dialog open={open} onClose={close} backdrop="dim" aria-labelledby={headingId}>…</Dialog>`,
    render: show(<Chooser backdrop="dim" opener="Open a dim chooser" />),
  },
  {
    title: "Primer's Dialog",
    caption: "Primer's own, for comparison: a header, a body and footer buttons.",
    code: `<Dialog title="Primer's dialog" onClose={close}
  footerButtons={[{ buttonType: 'primary', content: 'Close', onClick: close }]}>…</Dialog>`,
    render: show(<PrimerOwn />),
  },
];

export function DialogDemo() {
  return <Examples examples={EXAMPLES} />;
}
