/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useState } from 'react';
import { Text } from '@primer/react';
import { SyncIcon, TrashIcon } from '@primer/octicons-react';
import {
  Box,
  CopyToClipboardButton,
  DownloadCSVButton,
  DownloadJsonButton,
  LongActionButton,
  UploadButton,
  UploadIconButton,
} from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

const wait = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms));

function CopyWithResult() {
  const [result, setResult] = useState<string>('');
  return (
    <Row>
      <Text sx={{ fontFamily: 'mono', fontSize: 1 }}>dla_3f9c…a21e</Text>
      <CopyToClipboardButton value="dla_3f9c2e7d8b1a21e" ariaLabel="Copy the key" onResult={copied => setResult(copied ? 'Copied' : 'Could not copy')} />
      <Text sx={{ color: 'fg.muted', fontSize: 1 }}>{result}</Text>
    </Row>
  );
}

function Uploads() {
  const [files, setFiles] = useState<string[]>([]);
  const upload = async (file: File) => {
    await wait(300);
    setFiles(previous => [...previous, `${file.name} (${file.size} bytes)`]);
  };
  return (
    <Box display="grid" gap={2}>
      <Row>
        <UploadButton label="Upload files" multiple upload={upload} />
        <UploadButton label="Upload" variant="default" upload={upload} />
        <UploadIconButton label="Upload a file" upload={upload} />
      </Row>
      {files.length > 0 && <Text sx={{ color: 'fg.muted', fontSize: 1 }}>Read: {files.join(', ')}</Text>}
    </Box>
  );
}

const ROWS = [
  { name: 'alpha', runs: 12, ok: 'yes' },
  { name: 'beta', runs: 3, ok: 'no' },
];

const EXAMPLES: Example[] = [
  {
    title: 'Copy to clipboard',
    caption: 'An icon button that copies value and says so in its tooltip; onResult tells the caller whether it could. Sizes, variants and disabled as Primer has them.',
    code: `<CopyToClipboardButton value={key} ariaLabel="Copy the key" onResult={copied => …} />
<CopyToClipboardButton value={key} size="medium" variant="default" />
<CopyToClipboardButton value={key} disabled />`,
    render: () => (
      <Box display="grid" gap={2}>
        <CopyWithResult />
        <Row>
          <CopyToClipboardButton value="small invisible" />
          <CopyToClipboardButton value="medium default" size="medium" variant="default" />
          <CopyToClipboardButton value="primary" size="medium" variant="primary" />
          <CopyToClipboardButton value="disabled" disabled />
        </Row>
      </Box>
    ),
  },
  {
    title: 'A long action',
    caption: 'An icon button whose onClick returns a promise: it spins and is disabled until the promise settles. inProgress shows the spinner when the work was started elsewhere.',
    code: `<LongActionButton label="Refresh" icon={SyncIcon} onClick={() => refresh()} />
<LongActionButton label="Delete" icon={TrashIcon} onClick={…} inProgress />
<LongActionButton label="Delete" icon={TrashIcon} onClick={…} disabled />`,
    render: () => (
      <Row>
        <LongActionButton label="Refresh (two seconds)" icon={SyncIcon} onClick={() => wait(2000)} />
        <LongActionButton label="Deleting" icon={TrashIcon} onClick={() => wait(0)} inProgress />
        <LongActionButton label="Delete" icon={TrashIcon} onClick={() => wait(0)} disabled />
      </Row>
    ),
  },
  {
    title: 'Upload',
    caption: 'A button that opens the file chooser and hands each file to upload; multiple takes several. UploadIconButton is the same as an icon.',
    code: `<UploadButton label="Upload files" multiple upload={file => send(file)} />
<UploadButton label="Upload" variant="default" upload={…} />
<UploadIconButton label="Upload a file" upload={…} />`,
    render: () => <Uploads />,
  },
  {
    title: 'Download as CSV or JSON',
    caption: 'Buttons that save data as a file: an array of rows as CSV, anything as JSON (extension json by default).',
    code: `<DownloadCSVButton data={rows} fileName="runs" />
<DownloadJsonButton data={rows} fileName="runs" variant="primary" />`,
    render: () => (
      <Row>
        <DownloadCSVButton data={ROWS} fileName="runs" />
        <DownloadJsonButton data={ROWS} fileName="runs" variant="primary" />
      </Row>
    ),
  },
];

export function ActionButtonsDemo() {
  return <Examples examples={EXAMPLES} />;
}
