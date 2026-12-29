// @vitest-environment jsdom
/** What a form around a table hears of the controls in it. */

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type { TableColumn } from './Table.types';

import { Table } from './Table.component';

type Line = { readonly id: string; readonly name: string };

const COLUMNS: readonly TableColumn<Line>[] = [
  { compact: 'title', isPrimaryKey: true, key: 'id', label: 'Id' },
  {
    dataType: 'string',
    key: 'name',
    label: 'Name',
    render: ({ name }) => (
      <input aria-label={`Note ${name}`} defaultValue='' name='note' />
    ),
  },
];

const ROWS: readonly Line[] = [{ id: 'a', name: 'Alpha' }];

const open = () => {
  const onChange = vi.fn();
  const onInput = vi.fn();
  const page = (
    <form onChange={onChange} onInput={onInput}>
      <Table
        columns={COLUMNS}
        compactLayout='cards'
        features={{ columnMenu: true, settings: true, toolbar: true }}
        layout='static'
        response={ROWS}
        title='Lines'
        viewSwitchKey='lines'
      />
    </form>
  );
  const Stub = createRoutesStub([{ Component: () => page, path: '/' }]);

  render(<Stub />);

  return { onChange, onInput };
};

type ChangeArgs = { readonly control: HTMLElement; readonly value: string };

const change = ({ control, value }: ChangeArgs) => {
  fireEvent.input(control, { target: { value } });
  fireEvent.change(control, { target: { value } });
};

beforeAll(stubPopoverAndDialog);

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

describe('a form around a table', () => {
  it.each([
    { name: 'View', value: 'cards' },
    { name: 'Sort by', value: 'name' },
  ])('does not hear of the "$name" list', ({ name, value }) => {
    const heard = open();
    const control = screen.getByLabelText<HTMLSelectElement>(name);

    change({ control, value });

    expect(control.value).toBe(value);
    expect(heard.onChange).not.toHaveBeenCalled();
    expect(heard.onInput).not.toHaveBeenCalled();
  });

  it.each([
    {
      drawer: 'table',
      path: [() => screen.getByRole('button', { name: 'Table settings' })],
    },
    {
      drawer: 'column',
      path: [
        () => screen.getByRole('button', { name: 'Name column actions' }),
        () => screen.getByText('Manage Column'),
      ],
    },
  ])('does not hear of the $drawer settings', async ({ path }) => {
    const heard = open();

    for (const find of path)
      await act(async () => {
        fireEvent.click(find());
      });

    const fields = [
      ...screen
        .getByRole('dialog')
        .querySelectorAll<HTMLElement>('input, select'),
    ];
    for (const control of fields) change({ control, value: 'x' });
    expect(fields.length).toBeGreaterThan(0);
    expect(heard.onChange).not.toHaveBeenCalled();
    expect(heard.onInput).not.toHaveBeenCalled();
  });

  it('hears of a field in a cell', () => {
    const heard = open();

    change({ control: screen.getByLabelText('Note Alpha'), value: 'typed' });

    expect(heard.onChange).toHaveBeenCalled();
    expect(heard.onInput).toHaveBeenCalled();
  });
});
