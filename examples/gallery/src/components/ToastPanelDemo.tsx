/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { Button } from '@primer/react';
import { ToastPanel, defaultAutoClose, toastQueue, type ToastVariant } from '@datalayer/primer-addons';
import { Examples, Row, type Example } from './Examples';

const push = (variant: ToastVariant, message: string, detail?: string) =>
  toastQueue.push({ variant, message, detail, autoClose: defaultAutoClose(variant) });

const EXAMPLES: Example[] = [
  {
    title: 'Toasts',
    caption: 'toastQueue holds the toasts; ToastPanel, mounted once, shows them in a sliding panel. Info and success go after five seconds, a warning or an error stays until dismissed.',
    code: `<ToastPanel />  // once, near the root

toastQueue.push({ variant: 'success', message: 'Saved.', autoClose: defaultAutoClose('success') });`,
    render: () => (
      <Row>
        <Button onClick={() => push('info', 'The runtime is starting.')}>Info</Button>
        <Button onClick={() => push('success', 'Saved.')}>Success</Button>
        <Button onClick={() => push('warning', 'Credits are running low.')}>Warning</Button>
        <Button variant="danger" onClick={() => push('error', 'The request failed.', 'HTTP 503: Service Unavailable')}>
          Error, with a detail
        </Button>
        <Button
          onClick={() =>
            toastQueue.push({
              variant: 'info',
              message: 'A new version is ready.',
              autoClose: false,
              actions: [{ label: 'Reload', displayType: 'accent', callback: () => toastQueue.dismiss() }],
            })
          }
        >
          With an action
        </Button>
        <Button variant="invisible" onClick={() => toastQueue.dismiss()}>Dismiss all</Button>
      </Row>
    ),
  },
];

export function ToastPanelDemo() {
  return (
    <>
      <Examples examples={EXAMPLES} />
      <ToastPanel />
    </>
  );
}
