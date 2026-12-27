import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { resolveTableCards } from './resolveTableCards.util';

type Row = {
  readonly id: string;
  readonly name: string;
  readonly state: string;
};

const slotsOf = (columns: readonly TableColumn<Row>[]) =>
  [...resolveTableCards({ columns })].map(([name, { isLead, slot }]) => [
    name,
    slot,
    isLead,
  ]);

describe('resolveTableCards', () => {
  it('makes every column a field when none is a title, and the first one leads', () => {
    expect(
      slotsOf([
        { key: 'actions', label: 'Actions' },
        { compact: 'hidden', key: 'id', label: 'Id' },
        { key: 'name', label: 'Name' },
        { compact: 'field', key: 'state', label: 'State' },
      ]),
    ).toStrictEqual([
      ['actions', 'actions', false],
      ['id', 'hidden', false],
      ['name', 'field', true],
      ['state', 'field', false],
    ]);
  });

  it('leads with the first title and sets the next ones aside', () => {
    expect(
      slotsOf([
        { key: 'id', label: 'Id' },
        { compact: 'title', key: 'name', label: 'Name' },
        { compact: 'title', key: 'state', label: 'State' },
      ]),
    ).toStrictEqual([
      ['id', 'field', false],
      ['name', 'title', true],
      ['state', 'aside', false],
    ]);
  });

  it('keeps the actions in their place whatever they declare, unless hidden', () => {
    expect(
      slotsOf([
        { compact: 'title', key: 'actions', label: 'Actions' },
        { compact: 'title', key: 'name', label: 'Name' },
      ]),
    ).toStrictEqual([
      ['actions', 'actions', false],
      ['name', 'title', true],
    ]);
    expect(
      slotsOf([{ compact: 'hidden', key: 'actions', label: 'Actions' }]),
    ).toStrictEqual([['actions', 'hidden', false]]);
  });

  it('carries the label', () => {
    expect(
      resolveTableCards<Row>({ columns: [{ key: 'name', label: 'Name' }] }).get(
        'name',
      )?.label,
    ).toBe('Name');
  });
});
