// @vitest-environment jsdom
/**
 * What a table whose columns have `renderLines` puts in the document, and what `verticalAlign` changes.
 * jsdom does no layout, so the places in a card and the alignment are read from the compiled StyleX rules, and `e2e/table-lines.spec.ts` in the showcase asserts what a browser makes of them.
 */

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { TableColumn, TableProps } from './Table.types';

import { Table } from './Table.component';
import { tableCards } from './TableBase/tableCards.stylex';

type RenderSavesArgs = {
  readonly columns?: readonly TableColumn<Save>[];
  readonly compactLayout?: 'cards' | 'none';
  readonly isLoading?: boolean;
  readonly isStriped?: boolean;
  readonly rows?: readonly Save[];
  readonly verticalAlign?: TableProps<Save, readonly Save[]>['verticalAlign'];
};

type Save = {
  readonly after: readonly string[];
  readonly field: readonly string[];
  readonly id: string;
  readonly person: string;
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
  {
    after: ['12', 'Cut'],
    field: ['Price', 'Name', 'Notes'],
    id: 'a',
    person: 'Ana',
  },
  { after: ['14'], field: ['Price'], id: 'b', person: 'Leo' },
  { after: [], field: [], id: 'c', person: 'Kim' },
];

const COLUMNS: readonly TableColumn<Save>[] = [
  { compact: 'hidden', isPrimaryKey: true, key: 'id', label: 'Id' },
  { compact: 'title', key: 'person', label: 'Person' },
  {
    compact: 'title',
    key: 'field',
    label: 'Field',
    renderLines: ({ field }) => field,
  },
  {
    dataType: 'number',
    key: 'after',
    label: 'After',
    renderLines: ({ after }) => after,
  },
  {
    compact: 'full',
    key: 'actions',
    label: 'Actions',
    render: ({ person }) => <button type='button'>Open {person}</button>,
    renderLines: () => ['never', 'drawn'],
  },
];

const PLAIN_COLUMNS: readonly TableColumn<Save>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Id' },
  { cell: { kind: 'text' }, key: 'person', label: 'Person' },
  {
    key: 'actions',
    label: 'Actions',
    render: () => <button type='button'>Open</button>,
  },
];

const saves = ({
  columns = COLUMNS,
  compactLayout = 'none',
  isLoading,
  isStriped,
  rows = ROWS,
  verticalAlign,
}: RenderSavesArgs = {}) => (
  <Table
    columns={columns}
    footer='Three saves'
    isLoading={isLoading}
    isStriped={isStriped}
    response={rows}
    title='Saves'
    verticalAlign={verticalAlign}
    {...(compactLayout === 'cards'
      ? { compactLayout, layout: 'static' }
      : { layout: 'static' })}
  />
);

const bodies = () => [
  ...document.querySelectorAll<HTMLElement>('table > tbody'),
];

const bodyAt = (index: number) => {
  const body = bodies()[index];

  if (body === undefined) throw new Error(`There is no row ${index}.`);

  return body;
};

const cellAt = ({
  column,
  line = 1,
}: {
  readonly column: string;
  readonly line?: number;
}) => {
  const cell = bodyAt(0).querySelector<HTMLElement>(
    `:scope > tr:nth-child(${line}) > [data-column-key="${CSS.escape(column)}"]`,
  );

  if (cell === null) throw new Error(`Line ${line} has no ${column}.`);

  return cell;
};

const narrow = (args: Omit<Parameters<typeof read>[0], 'condition'>) =>
  read({ ...args, condition: tableCards.narrow });

const texts = (body: HTMLElement) =>
  [...body.querySelectorAll(':scope > tr')].map((line) =>
    [...line.querySelectorAll(':scope > td')].map((cell) => [
      cell.textContent,
      cell.getAttribute('rowspan'),
    ]),
  );

const stripe = () =>
  read({
    element: bodyAt(0),
    property: 'background-color',
    pseudo: ':nth-of-type(even)',
  });

const ruleOrders = () =>
  [...document.querySelectorAll<HTMLElement>('tbody > tr')].map((element) =>
    read({ element, property: 'order', pseudo: '::before' }),
  );

const alignmentOf = (column: string) => {
  const element = cellAt({ column });

  return [
    read({ element, property: 'vertical-align' }),
    read({ element, property: 'padding-top' }) ??
      read({ element, property: 'padding-block' }),
  ];
};

const ExpandableSaves = () => {
  const [isOpen, setIsOpen] = useState(false);

  return saves({
    columns: [
      { isPrimaryKey: true, key: 'id', label: 'Id' },
      {
        key: 'field',
        label: 'Field',
        renderLines: ({ field }) => (isOpen ? field : field.slice(0, 1)),
      },
      {
        key: 'person',
        label: 'More',
        render: ({ person }) => (
          <button
            onClick={() => {
              setIsOpen(!isOpen);
            }}
            type='button'
          >
            More of {person}
          </button>
        ),
      },
    ],
  });
};

afterEach(cleanup);

describe('Table with renderLines', () => {
  it('draws each row as a body of its own, its other columns beside all the lines', () => {
    render(saves());

    expect(bodies().map((body) => texts(body))).toStrictEqual([
      [
        [
          ['a', '3'],
          ['Ana', '3'],
          ['Price', null],
          ['12', null],
          ['Open Ana', '3'],
        ],
        [
          ['Name', null],
          ['Cut', null],
        ],
        [
          ['Notes', null],
          ['', null],
        ],
      ],
      [
        [
          ['b', null],
          ['Leo', null],
          ['Price', null],
          ['14', null],
          ['Open Leo', null],
        ],
      ],
      [
        [
          ['c', null],
          ['Kim', null],
          ['', null],
          ['', null],
          ['Open Kim', null],
        ],
      ],
    ]);
  });

  it('numbers no row, since a row is more than one tr', () => {
    render(saves());

    expect(document.querySelectorAll('[aria-rowindex]')).toHaveLength(0);
    expect(screen.getByTestId('table-footer').textContent).toBe('Three saves');
  });

  it('writes the roles out only where a card takes them away', () => {
    const { unmount } = render(saves());

    expect(bodyAt(0).getAttribute('role')).toBeNull();
    unmount();
    render(saves({ compactLayout: 'cards' }));
    expect(bodyAt(0).getAttribute('role')).toBe('rowgroup');
    expect(cellAt({ column: 'after', line: 2 }).getAttribute('role')).toBe(
      'cell',
    );
  });

  it('hydrates the markup of the server without a change', async () => {
    const tree = saves({ compactLayout: 'cards' });
    const container = renderServerMarkup(tree);
    const markup = container.cloneNode(true);
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    expect(bodies()).toHaveLength(ROWS.length);
    expect(container.isEqualNode(markup)).toBe(true);
    expect(onRecoverableError).not.toHaveBeenCalled();
    unmount();
  });

  it('keeps one body for the empty state, and while the first rows load', () => {
    const { unmount } = render(saves({ rows: [] }));

    expect(bodies()).toHaveLength(1);
    expect(screen.getByTestId('table-empty-state-viewport')).toBeTruthy();
    unmount();
    render(saves({ isLoading: true, rows: [] }));
    expect(bodies().map(({ children }) => children.length)).toStrictEqual([0]);
  });

  it('keeps the focus on a control beside the lines when lines come and go', () => {
    render(<ExpandableSaves />);

    const button = screen.getByRole('button', { name: 'More of Ana' });

    button.focus();
    fireEvent.click(button);
    expect(bodyAt(0).querySelectorAll('tr')).toHaveLength(3);
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    expect(bodyAt(0).querySelectorAll('tr')).toHaveLength(1);
    expect(document.activeElement).toBe(button);
  });

  it('puts the stripe and the line under a row on the row, not on its lines', () => {
    render(saves());

    const [line] = bodyAt(0).querySelectorAll<HTMLElement>('tr');

    if (line === undefined) throw new Error('The row has no line.');

    expect(read({ element: line, property: 'background-color' })).toBe(
      'transparent',
    );
    expect(
      read({
        element: bodyAt(0),
        property: 'background-color',
        pseudo: ':nth-of-type(even)',
      }),
    ).toBe(
      read({
        element: bodyAt(1),
        property: 'background-color',
        pseudo: ':nth-of-type(even)',
      }),
    );
    expect(
      [1, 2, 3].map((index) =>
        read({
          element: cellAt({ column: 'after', line: index }),
          property: 'border-bottom-width',
        }),
      ),
    ).toStrictEqual([
      '0',
      '0',
      read({
        element: cellAt({ column: 'id' }),
        property: 'border-bottom-width',
      }),
    ]);
  });

  it.each(['cards', 'none'] as const)(
    'draws stripes only when asked, with compactLayout %s',
    (compactLayout) => {
      const { unmount } = render(saves({ compactLayout }));

      expect(stripe()).toBeDefined();
      unmount();
      render(saves({ compactLayout, isStriped: false }));
      expect(stripe()).toBeUndefined();
    },
  );

  it('ignores the lines in the virtual layout', () => {
    render(
      <Table
        columns={COLUMNS}
        response={ROWS}
        title='Saves'
        verticalAlign='top'
      />,
    );

    expect(bodies()).toHaveLength(1);
    expect(document.querySelectorAll('td[rowspan]')).toHaveLength(0);
  });
});

describe('Table with renderLines as cards', () => {
  it('makes one box of a row and places its lines in it, each under a rule', () => {
    render(saves({ compactLayout: 'cards' }));

    const lines = [...bodyAt(0).querySelectorAll<HTMLElement>('tr')];

    expect(narrow({ element: bodyAt(0), property: 'display' })).toBe('flex');
    expect(
      lines.map((element) => narrow({ element, property: 'display' })),
    ).toStrictEqual(['contents', 'contents', 'contents']);
    expect(
      [
        { column: 'person' },
        { column: 'field' },
        { column: 'after' },
        { column: 'field', line: 2 },
        { column: 'after', line: 2 },
        { column: 'actions' },
      ].map((place) => narrow({ element: cellAt(place), property: 'order' })),
    ).toStrictEqual(['0', '11', '12', '21', '22', '40']);
  });

  it('wraps the cells of a row only in a card', () => {
    const { unmount } = render(saves({ compactLayout: 'cards' }));

    expect(narrow({ element: bodyAt(0), property: 'flex-wrap' })).toBe('wrap');
    unmount();
    render(saves());
    expect(
      narrow({ element: bodyAt(0), property: 'flex-wrap' }),
    ).toBeUndefined();
  });

  it('draws the rules only in a card, and none for a row without lines', () => {
    const { unmount } = render(saves({ compactLayout: 'cards' }));

    expect(ruleOrders()).toStrictEqual(['10', '20', '30', '10', undefined]);
    unmount();
    render(saves());
    expect(ruleOrders()).toStrictEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('labels a value of a line, heads the line with its title and leaves out what is empty', () => {
    render(saves({ compactLayout: 'cards' }));

    expect(cellAt({ column: 'after' }).textContent).toBe('After12');
    expect(cellAt({ column: 'field' }).textContent).toBe('Price');
    expect(
      narrow({ element: cellAt({ column: 'field' }), property: 'flex-basis' }),
    ).toBe('100%');
    expect(
      narrow({
        element: cellAt({ column: 'after', line: 3 }),
        property: 'display',
      }),
    ).toBe('none');
  });
});

describe('the vertical alignment of a row', () => {
  it('is the middle unless the table asks for the top', () => {
    const { unmount } = render(saves({ columns: PLAIN_COLUMNS }));

    expect(alignmentOf('id')).toStrictEqual(['middle', undefined]);
    unmount();
    render(saves({ columns: PLAIN_COLUMNS, verticalAlign: 'middle' }));
    expect(alignmentOf('id')).toStrictEqual(['middle', undefined]);
  });

  it('lines the first lines up at the top, a text as deep as in a row of one line', () => {
    render(saves({ columns: PLAIN_COLUMNS, verticalAlign: 'top' }));

    const text = ['baseline', 'max(0px, calc((32px - 1lh) / 2 - 1px))'];

    expect(alignmentOf('id')).toStrictEqual(text);
    expect(alignmentOf('person')).toStrictEqual(text);
    expect(alignmentOf('actions')).toStrictEqual(['baseline', spacing.xxs]);
    expect(document.querySelectorAll('tbody > tr[aria-rowindex]')).toHaveLength(
      ROWS.length,
    );
  });

  it('gives a yes or no the depth of a text', () => {
    render(
      <Table
        columns={[
          { key: 'id', label: 'Id' },
          { key: 'isPaid', label: 'Paid' },
        ]}
        layout='static'
        response={[{ id: 'a', isPaid: true }]}
        title='Orders'
        verticalAlign='top'
      />,
    );

    expect(alignmentOf('isPaid')).toStrictEqual(alignmentOf('id'));
  });

  it('is always the top in a table with lines', () => {
    render(saves({ verticalAlign: 'middle' }));

    expect(alignmentOf('id')[0]).toBe('baseline');
    expect(alignmentOf('field')[0]).toBe('baseline');
  });
});
