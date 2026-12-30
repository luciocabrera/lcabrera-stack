import { describe, expect, it } from 'vite-plus/test';

import type { TableCardField, TableColumn } from '../Table.types';

import { resolveCardCells } from './resolveCardCells.util';
import { resolveTableCards } from './resolveTableCards.util';

type Row = {
  readonly id: string;
  readonly name: string;
  readonly state: string;
};

const COLUMNS: readonly TableColumn<Row>[] = [
  { key: 'id', label: 'Id' },
  { key: 'name', label: 'Name' },
  { key: 'state', label: 'State' },
  { key: 'actions', label: 'Actions' },
];

const own = (id: string): TableCardField<Row> => ({
  id,
  label: id,
  render: () => id,
});

const keysOf = (cardFields: readonly TableCardField<Row>[]) =>
  resolveCardCells({
    cardFields,
    columns: COLUMNS,
    hasCards: true,
  }).columns.map(({ key }) => key);

describe('resolveCardCells', () => {
  it('leaves the cells alone without cards', () => {
    expect(
      resolveCardCells({
        cardFields: [own('a')],
        columns: COLUMNS,
        hasCards: false,
      }),
    ).toStrictEqual({ cards: undefined, columns: COLUMNS });
  });

  it('follows the columns without fields', () => {
    expect(
      resolveCardCells({ columns: COLUMNS, hasCards: true }),
    ).toStrictEqual({
      cards: resolveTableCards({ columns: COLUMNS }),
      columns: COLUMNS,
    });
  });

  it('puts the cell of an own field after the field before it', () => {
    expect(
      keysOf([
        own('first'),
        { columnKey: 'name' },
        own('a'),
        own('b'),
        { columnKey: 'id' },
        own('last'),
      ]),
    ).toStrictEqual([
      'card:0:first',
      'id',
      'card:5:last',
      'name',
      'card:2:a',
      'card:3:b',
      'state',
      'actions',
    ]);
  });

  it('keeps the cells of the columns when the fields only name them', () => {
    expect(keysOf([{ columnKey: 'state' }, { columnKey: 'id' }])).toStrictEqual(
      COLUMNS.map(({ key }) => key),
    );
  });

  it('gives the cards the order of the fields', () => {
    const { cards = [] } = resolveCardCells({
      cardFields: [
        { columnKey: 'state' },
        { columnKey: 'name', place: 'title' },
        { ...own('aside'), place: 'title' },
        { columnKey: 'id', place: 'full' },
      ],
      columns: COLUMNS,
      hasCards: true,
    });

    expect(
      [...cards].map(([key, { isCardOnly, isLead, order, slot }]) => [
        key,
        slot,
        order,
        isLead,
        isCardOnly,
      ]),
    ).toStrictEqual([
      ['state', 'field', 3, false, undefined],
      ['name', 'title', -999, true, undefined],
      ['card:2:aside', 'aside', -998, false, true],
      ['id', 'full', 6, false, undefined],
      ['actions', 'actions', undefined, false, undefined],
    ]);
  });

  it('puts a field that leads the card on the first line', () => {
    expect(
      resolveCardCells({
        cardFields: [{ columnKey: 'state' }],
        columns: COLUMNS,
        hasCards: true,
      }).cards?.get('state'),
    ).toMatchObject({ isLead: true, order: -1000, slot: 'field' });
  });
});
