import { expect, it } from 'vite-plus/test';

import type { CsvColumn } from './csv.types';

import { toCsv } from './to-csv.util';

type Sale = {
  readonly amount: number;
  readonly client: string;
  readonly isPaid?: boolean;
};

const columns: readonly CsvColumn<Sale>[] = [
  { getValue: ({ client }) => client, header: 'Client' },
  { getValue: ({ amount }) => amount, header: 'Amount, total' },
  { getValue: ({ isPaid }) => isPaid, header: 'Paid' },
];

const rows: readonly Sale[] = [
  { amount: 1234.5, client: 'Ana "Nita" Ruiz', isPaid: true },
  { amount: -7, client: '=1+1' },
];

it('writes a header and rows with a comma and CRLF by default', () => {
  expect(toCsv({ columns, rows })).toBe(
    [
      'Client,"Amount, total",Paid',
      '"Ana ""Nita"" Ruiz",1234.5,true',
      '=1+1,-7,',
    ].join('\r\n'),
  );
});

it('follows the separator, line end, number format and formula options', () => {
  const numbers = new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 2,
    useGrouping: false,
  });

  expect(
    toCsv({
      columns,
      formatNumber: (value) => numbers.format(value),
      lineEnd: '\n',
      rows,
      separator: ';',
      shouldEscapeFormulas: true,
    }),
  ).toBe(
    [
      'Client;Amount, total;Paid',
      '"Ana ""Nita"" Ruiz";1234,50;true',
      "'=1+1;-7,00;",
    ].join('\n'),
  );
});

it('quotes a number whose decimal mark is the separator', () => {
  expect(
    toCsv({
      columns: [{ getValue: (value: number) => value, header: 'Value' }],
      formatNumber: (value) => value.toFixed(1).replace('.', ','),
      rows: [1.5],
    }),
  ).toBe('Value\r\n"1,5"');
});

it('writes only the header when there are no rows', () => {
  expect(toCsv({ columns, rows: [] })).toBe('Client,"Amount, total",Paid');
});
