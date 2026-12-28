import { describe, expect, it } from 'vite-plus/test';

import type { TableColumn } from '../Table.types';

import { resolveTableCards } from './resolveTableCards.util';

type Row = {
  readonly id: string;
  readonly name: string;
  readonly state: string;
};

const renderLines = () => ['one'];

const slotsOf = (columns: readonly TableColumn<Row>[]) =>
  [...resolveTableCards({ columns })].map(([name, { isLead, slot }]) => [
    name,
    slot,
    isLead,
  ]);

describe('resolveTableCards', () => {
  it('heads each line with a title that has lines, and never leads the card with one', () => {
    expect(
      slotsOf([
        { compact: 'title', key: 'state', label: 'State', renderLines },
        { key: 'name', label: 'Name' },
      ]),
    ).toStrictEqual([
      ['state', 'lineTitle', false],
      ['name', 'field', true],
    ]);
    expect(
      slotsOf([
        { key: 'state', label: 'State', renderLines },
        { compact: 'full', key: 'name', label: 'Name', renderLines },
      ]),
    ).toStrictEqual([
      ['state', 'field', false],
      ['name', 'full', false],
    ]);
  });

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

  it('puts a full column under the fields, never at the head of the card', () => {
    expect(
      slotsOf([
        { compact: 'full', key: 'id', label: 'Id' },
        { key: 'name', label: 'Name' },
        { compact: 'full', key: 'actions', label: 'Actions' },
      ]),
    ).toStrictEqual([
      ['id', 'full', false],
      ['name', 'field', true],
      ['actions', 'full', false],
    ]);
    expect(
      slotsOf([
        { compact: 'full', key: 'id', label: 'Id' },
        { compact: 'title', key: 'name', label: 'Name' },
      ]),
    ).toStrictEqual([
      ['id', 'full', false],
      ['name', 'title', true],
    ]);
  });

  it('keeps the actions in their place whatever they declare, unless full or hidden', () => {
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
    expect(
      slotsOf([{ compact: 'full', key: 'actions', label: 'Actions' }]),
    ).toStrictEqual([['actions', 'full', false]]);
  });

  it('carries the label', () => {
    expect(
      resolveTableCards<Row>({ columns: [{ key: 'name', label: 'Name' }] }).get(
        'name',
      )?.label,
    ).toBe('Name');
  });
});
