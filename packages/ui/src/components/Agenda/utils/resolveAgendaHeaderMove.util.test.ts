import { describe, expect, it } from 'vite-plus/test';

import type {
  AgendaHeaders,
  AgendaTarget,
} from '#ui/components/Agenda/Agenda.types';

import { resolveAgendaHeaderMove } from './resolveAgendaHeaderMove.util';

const dayOf = (date: string) => ({
  date,
  isToday: false,
  label: date,
  name: date,
});

const columnOf = (key: string) => ({
  date: key,
  dayName: key,
  isDayStart: false,
  isToday: false,
  key,
  resource: { id: key, label: key },
});

const HEADERS: AgendaHeaders = {
  days: [
    { columnIndex: 0, day: dayOf('d0'), key: 'd0', span: 2 },
    { columnIndex: 2, day: dayOf('d1'), key: 'd1', span: 2 },
  ],
  resources: ['r0', 'r1', 'r2', 'r3'].map((key, columnIndex) => ({
    column: columnOf(key),
    columnIndex,
    key,
  })),
};

const TARGETS: readonly AgendaTarget[] = [
  { columnIndex: 1, end: 15, key: 't1', order: 0, start: 0 },
  { columnIndex: 1, end: 30, key: 't1-next', order: 1, start: 15 },
];

type MoveArgs = {
  readonly columnIndex?: number;
  readonly from: string;
  readonly key: string;
};

const move = ({ columnIndex, from, key }: MoveArgs) =>
  resolveAgendaHeaderMove({
    columnIndex,
    fromKey: from,
    headers: HEADERS,
    key,
    targets: TARGETS,
  })?.key;

describe('resolveAgendaHeaderMove', () => {
  it.each([
    { expected: 'r1', from: 't1', key: 'ArrowUp' },
    { expected: undefined, from: 't1-next', key: 'ArrowUp' },
    { expected: undefined, from: 't1', key: 'ArrowLeft' },
  ])(
    'moves $key from the target $from to $expected',
    ({ expected, from, key }) => {
      expect(move({ from, key })).toBe(expected);
    },
  );

  it.each([
    { expected: 'd0', from: 'r1', key: 'ArrowUp' },
    { expected: 'd1', from: 'r2', key: 'ArrowUp' },
    { expected: 't1', from: 'r1', key: 'ArrowDown' },
    { expected: undefined, from: 'r0', key: 'ArrowDown' },
    { expected: 'r0', from: 'r1', key: 'ArrowLeft' },
    { expected: 'r2', from: 'r1', key: 'ArrowRight' },
    { expected: undefined, from: 'r0', key: 'ArrowLeft' },
    { expected: undefined, from: 'r3', key: 'ArrowRight' },
    { expected: undefined, from: 'r1', key: 'Home' },
  ])(
    'moves $key from the resource header $from to $expected',
    ({ expected, from, key }) => {
      expect(move({ from, key })).toBe(expected);
    },
  );

  it.each([
    { column: undefined, expected: 'r2', key: 'ArrowDown' },
    { column: 3, expected: 'r3', key: 'ArrowDown' },
    { column: 0, expected: 'r2', key: 'ArrowDown' },
    { column: 9, expected: 'r3', key: 'ArrowDown' },
    { column: 3, expected: undefined, key: 'ArrowUp' },
    { column: 3, expected: 'd0', key: 'ArrowLeft' },
    { column: 3, expected: undefined, key: 'ArrowRight' },
    { column: 3, expected: undefined, key: 'End' },
  ])(
    'moves $key from a day header, last in column $column, to $expected',
    ({ column, expected, key }) => {
      expect(move({ columnIndex: column, from: 'd1', key })).toBe(expected);
    },
  );

  it('moves nothing from a key that is neither a target nor a header', () => {
    expect(
      move({ columnIndex: 1, from: 'elsewhere', key: 'ArrowRight' }),
    ).toBeUndefined();
  });
});
