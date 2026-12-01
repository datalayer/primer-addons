/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { useState } from 'react';
import {
  Button,
  Checkbox,
  FormControl,
  Radio,
  RadioGroup,
  Select,
  Textarea,
  TextInput,
} from '@primer/react';
import { SearchIcon } from '@primer/octicons-react';
import { Box } from '@datalayer/primer-addons';
import { Examples, type Example } from './Examples';

function Entry() {
  const [name, setName] = useState('');
  const [sent, setSent] = useState(false);
  const missing = sent && !name.trim();
  return (
    <Box
      as="form"
      display="grid"
      gap={3}
      maxWidth={420}
      onSubmit={(event: React.FormEvent) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <FormControl required>
        <FormControl.Label>Name</FormControl.Label>
        <TextInput block value={name} onChange={event => setName(event.target.value)} placeholder="Ada Lovelace" />
        {missing ? (
          <FormControl.Validation variant="error">Say a name.</FormControl.Validation>
        ) : (
          <FormControl.Caption>As it is shown to others.</FormControl.Caption>
        )}
      </FormControl>
      <FormControl>
        <FormControl.Label>Search</FormControl.Label>
        <TextInput block leadingVisual={SearchIcon} placeholder="Agents, notebooks…" />
      </FormControl>
      <FormControl>
        <FormControl.Label>Role</FormControl.Label>
        <Select block defaultValue="analyst">
          <Select.Option value="analyst">Analyst</Select.Option>
          <Select.Option value="engineer">Engineer</Select.Option>
          <Select.Option value="manager">Manager</Select.Option>
        </Select>
      </FormControl>
      <FormControl>
        <FormControl.Label>Message</FormControl.Label>
        <Textarea block rows={3} placeholder="What should the agent know?" />
      </FormControl>
      <RadioGroup name="plan">
        <RadioGroup.Label>Plan</RadioGroup.Label>
        <FormControl>
          <Radio value="free" defaultChecked />
          <FormControl.Label>Free</FormControl.Label>
        </FormControl>
        <FormControl>
          <Radio value="pro" />
          <FormControl.Label>Pro</FormControl.Label>
        </FormControl>
      </RadioGroup>
      <FormControl>
        <Checkbox defaultChecked />
        <FormControl.Label>Mail me when a run ends</FormControl.Label>
      </FormControl>
      <FormControl disabled>
        <FormControl.Label>Workspace</FormControl.Label>
        <TextInput block value="datalayer" readOnly />
      </FormControl>
      <Box display="flex" gap={2}>
        <Button type="submit" variant="primary">
          Save
        </Button>
        <Button type="reset" onClick={() => { setName(''); setSent(false); }}>
          Reset
        </Button>
      </Box>
    </Box>
  );
}

const EXAMPLES: Example[] = [
  {
    title: 'A form entry',
    caption:
      "Primer's form controls on the theme: a required field with its caption and its error, a field with an icon, a select, a text area, radios, a checkbox and a disabled field. Their borders and focus rings come from the theme's control variables.",
    code: `<FormControl required>
  <FormControl.Label>Name</FormControl.Label>
  <TextInput block placeholder="Ada Lovelace" />
  <FormControl.Caption>As it is shown to others.</FormControl.Caption>
</FormControl>`,
    render: () => <Entry />,
  },
];

export function FormDemo() {
  return <Examples examples={EXAMPLES} />;
}
