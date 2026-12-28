// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it } from 'vite-plus/test';

import type { TableColumn } from './Table.types';

import { TextInput } from '../TextInput';
import { Table } from './Table.component';

type EditableTableProps = {
  readonly layout: 'static' | 'virtual';
  readonly source: 'closure' | 'line' | 'row';
};

type Line = { readonly id: string; readonly text: string };

const EditableTable = ({ layout, source }: EditableTableProps) => {
  const [text, setText] = useState('aaaabbbb');
  const renderInput = (value: string) => (
    <TextInput
      aria-label='Line text'
      onChange={(event) => {
        setText(event.target.value);
      }}
      value={value}
    />
  );
  const columns: readonly TableColumn<Line>[] = [
    { isPrimaryKey: true, key: 'id', label: 'Id' },
    {
      key: 'text',
      label: 'Text',
      ...(source === 'line'
        ? { renderLines: () => ['', renderInput(text)] }
        : {
            render: (row) => renderInput(source === 'row' ? row.text : text),
          }),
    },
  ];

  return (
    <Table columns={columns} layout={layout} response={[{ id: '1', text }]} />
  );
};

const getInput = () =>
  screen.getByRole<HTMLInputElement>('textbox', { name: 'Line text' });

const typeAtCaret = (character: string) => {
  const input = getInput();
  const caret = input.selectionStart ?? 0;

  act(() => {
    input.setRangeText(character, caret, caret, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

afterEach(cleanup);

it.each([
  { layout: 'static', source: 'closure' },
  { layout: 'static', source: 'line' },
  { layout: 'static', source: 'row' },
  { layout: 'virtual', source: 'closure' },
  { layout: 'virtual', source: 'row' },
] as const)(
  'keeps the caret in a cell of the $layout layout when the value comes from the $source',
  ({ layout, source }) => {
    render(<EditableTable layout={layout} source={source} />);
    getInput().setSelectionRange(4, 4);

    for (const character of '123') typeAtCaret(character);

    expect(getInput().value).toBe('aaaa123bbbb');
    expect(getInput().selectionStart).toBe(7);
  },
);
