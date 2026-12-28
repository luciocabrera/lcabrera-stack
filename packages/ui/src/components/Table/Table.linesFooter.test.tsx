// @vitest-environment jsdom
/**
 * What `renderLinesFooter` puts under the lines of a row, as a table and as a card.
 * jsdom does no layout, so the places in a card are read from the compiled StyleX rules, and `e2e/table-lines.spec.ts` in the showcase asserts what a browser makes of them.
 */

import type { ReactNode } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';

import type { TableColumn } from './Table.types';

import { Table } from './Table.component';
import { tableCards } from './TableBase/tableCards.stylex';

type Save = {
  readonly after: readonly string[];
  readonly field: readonly string[];
  readonly id: string;
  readonly note: string;
};

type SavesProps = {
  readonly columns?: readonly TableColumn<Save>[];
  readonly compactLayout?: 'cards' | 'none';
  readonly renderLinesFooter?: (row: Save) => ReactNode;
  readonly rows?: readonly Save[];
};

const read = await createStylexDeclarationReader(
  import.meta.glob<string>(
    [
      '/src/components/Table/**/*.stylex.ts',
      '!/src/components/Table/**/*.fixtures.stylex.ts',
    ],
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const ROWS: readonly Save[] = [
  { after: ['12', 'Cut'], field: ['Price', 'Name'], id: 'a', note: 'Late' },
  { after: ['14'], field: ['Price'], id: 'b', note: 'Early' },
];

const toLineColumn = (key: 'after' | 'field'): TableColumn<Save> => ({
  key,
  label: key === 'after' ? 'After' : 'Field',
  renderLines: (row) => row[key],
});

const NOTE: TableColumn<Save> = { compact: 'full', key: 'note', label: 'Note' };
const AFTER = toLineColumn('after');
const FIELD = toLineColumn('field');
const ID: TableColumn<Save> = { isPrimaryKey: true, key: 'id', label: 'Id' };

const Saves = ({
  columns = [ID, FIELD, AFTER, NOTE],
  compactLayout = 'none',
  renderLinesFooter,
  rows = ROWS,
}: SavesProps) => (
  <Table
    columns={columns}
    renderLinesFooter={renderLinesFooter}
    response={rows}
    title='Saves'
    {...(compactLayout === 'cards'
      ? { compactLayout, layout: 'static' }
      : { layout: 'static' })}
  />
);

const ExpandableSaves = ({
  compactLayout,
}: Pick<SavesProps, 'compactLayout'>) => {
  const [openCount, setOpenCount] = useState(1);

  return (
    <Saves
      compactLayout={compactLayout}
      renderLinesFooter={({ id }) => (
        <button
          onClick={() => {
            setOpenCount(openCount === 1 ? 2 : 1);
          }}
          type='button'
        >
          More of {id}, {openCount} shown
        </button>
      )}
      rows={ROWS.map(({ after, field, ...save }) => ({
        ...save,
        after: after.slice(0, openCount),
        field: field.slice(0, openCount),
      }))}
    />
  );
};

const texts = () =>
  [...document.querySelectorAll('tbody')].map((body) =>
    [...body.querySelectorAll('tr')].map((line) =>
      [...line.querySelectorAll('td')].map((cell) => [
        cell.textContent,
        cell.rowSpan,
        cell.colSpan,
      ]),
    ),
  );

const footerAt = (index: number) => {
  const footer = screen.getAllByTestId('table-lines-footer')[index];

  if (footer === undefined) throw new Error(`There is no footer ${index}.`);

  return footer;
};

const orderOf = (element: HTMLElement) =>
  Number(read({ condition: tableCards.narrow, element, property: 'order' }));

afterEach(cleanup);

describe('Table with renderLinesFooter', () => {
  it('draws it as the last line, across the line columns and inside the spanning cells', () => {
    render(<Saves renderLinesFooter={({ id }) => `End of ${id}`} />);

    expect(texts()).toStrictEqual([
      [
        [
          ['a', 3, 1],
          ['Price', 1, 1],
          ['12', 1, 1],
          ['Late', 3, 1],
        ],
        [
          ['Name', 1, 1],
          ['Cut', 1, 1],
        ],
        [['End of a', 1, 2]],
      ],
      [
        [
          ['b', 2, 1],
          ['Price', 1, 1],
          ['14', 1, 1],
          ['Early', 2, 1],
        ],
        [['End of b', 1, 2]],
      ],
    ]);
    expect(footerAt(0).getAttribute('role')).toBeNull();
  });

  it.each([undefined, false, true, ''])(
    'draws no line for a row it returns %j for',
    (empty) => {
      render(
        <Saves renderLinesFooter={({ id }) => (id === 'a' ? empty : 'End')} />,
      );

      expect(texts().map(({ length }) => length)).toStrictEqual([2, 2]);
      expect(screen.getAllByTestId('table-lines-footer')).toHaveLength(1);
    },
  );

  it('draws a zero, which is a value', () => {
    render(<Saves renderLinesFooter={() => 0} />);

    expect(footerAt(0).textContent).toBe('0');
  });

  it('is under the first line columns when others stand apart', () => {
    render(
      <Saves
        columns={[FIELD, ID, AFTER]}
        compactLayout='cards'
        renderLinesFooter={() => 'End'}
      />,
    );

    expect(texts()[1]?.[1]).toStrictEqual([
      ['End', 1, 1],
      ['', 1, 1],
    ]);
    expect(
      [footerAt(0), footerAt(1)].map((element) =>
        read({ condition: tableCards.narrow, element, property: 'display' }),
      ),
    ).toStrictEqual(['block', 'none']);
  });

  it('is not called for the rows that hold the place of the first ones', () => {
    const calls: Save[] = [];

    render(
      <Table<Save, readonly Save[]>
        columns={[ID, FIELD]}
        layout='static'
        renderLinesFooter={(row) => {
          calls.push(row);

          return 'End';
        }}
        response={new Promise(() => {})}
        title='Saves'
      />,
    );

    expect(document.querySelectorAll('tbody').length).toBeGreaterThan(1);
    expect(calls).toHaveLength(0);
  });

  it.each(['cards', 'none'] as const)(
    'keeps the focus and draws the current values, with compactLayout %s',
    (compactLayout) => {
      render(<ExpandableSaves compactLayout={compactLayout} />);

      const button = screen.getByRole('button', { name: 'More of a, 1 shown' });

      button.focus();
      fireEvent.click(button);
      expect(texts()[0]).toHaveLength(3);
      expect(document.activeElement).toBe(button);
      expect(button.textContent).toBe('More of a, 2 shown');
      fireEvent.click(button);
      expect(texts()[0]).toHaveLength(2);
      expect(document.activeElement).toBe(button);
    },
  );

  it('ends the row with its line, and lines a text up as deep as the others', () => {
    render(<Saves renderLinesFooter={() => 'End'} />);

    const cut = document.querySelectorAll<HTMLElement>(
      '[data-column-key="after"]',
    )[2];
    if (cut === undefined) throw new Error('There is no second line.');

    const property = 'border-bottom-width';

    expect(read({ element: cut, property })).toBe('0');
    expect(read({ element: footerAt(0), property })).toMatch(/^var\(/u);
    expect(read({ element: footerAt(0), property: 'vertical-align' })).toBe(
      'baseline',
    );
  });

  it('is in a card between the last line and the full values, as wide as the card', () => {
    render(
      <Saves compactLayout='cards' renderLinesFooter={() => <b>End</b>} />,
    );

    const cells = [
      ...document.querySelectorAll<HTMLElement>('tbody:first-of-type td'),
    ];
    const byOrder = cells
      .toSorted((left, right) => orderOf(left) - orderOf(right))
      .map(({ textContent }) => textContent);

    expect(byOrder.slice(-3)).toStrictEqual(['AfterCut', 'End', 'NoteLate']);
    expect(footerAt(0).getAttribute('role')).toBe('cell');
    expect(
      read({
        condition: tableCards.narrow,
        element: footerAt(0),
        property: 'flex-basis',
      }),
    ).toBe('100%');
  });
});
