import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { findCardLeadColumn } from './findCardLeadColumn.util';

type Row = Record<string, unknown>;

type ToColumnArgs = Omit<TableColumn<Row>, 'label'>;

const toColumn = (args: ToColumnArgs): TableColumn<Row> => ({
  label: 'Label',
  ...args,
});

const ACTIONS = toColumn({ key: 'actions' });

const HEADED = toColumn({ compact: 'title', key: 'headed' });

const HIDDEN = toColumn({ compact: 'hidden', key: 'hidden' });

const LINES = toColumn({
  compact: 'title',
  key: 'lines',
  renderLines: () => [],
});

const PLAIN = toColumn({ key: 'plain' });

describe('findCardLeadColumn', () => {
  it.each([
    { columns: [ACTIONS, PLAIN], lead: PLAIN, name: 'the first field' },
    { columns: [PLAIN, HEADED], lead: HEADED, name: 'a title before a field' },
    { columns: [HIDDEN, PLAIN], lead: PLAIN, name: 'no hidden column' },
    { columns: [LINES, PLAIN], lead: PLAIN, name: 'no column with lines' },
    { columns: [ACTIONS, HIDDEN], lead: undefined, name: 'nothing' },
  ])('finds $name', ({ columns, lead }) => {
    expect(findCardLeadColumn({ columns })).toBe(lead);
  });
});
