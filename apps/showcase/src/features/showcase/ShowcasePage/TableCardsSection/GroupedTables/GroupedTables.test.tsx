// @vitest-environment jsdom

import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { GroupedTables } from './GroupedTables.component';
import { STATE_COSTS } from './GroupedTables.constants';

const textsOf = (elements: readonly HTMLElement[]) =>
  elements.map(({ textContent }) => textContent.replaceAll(/\s/gu, ' '));

const rowsOf = (testId: string) =>
  within(screen.getByTestId(testId))
    .getAllByTestId('table-group-header-row')
    .map((row) => textsOf(within(row).getAllByRole('cell')));

beforeEach(async () => {
  const Stub = createRoutesStub([{ Component: GroupedTables, path: '/' }]);

  await act(async () => {
    render(<Stub />);
  });
});

afterEach(cleanup);

describe.each([
  { testId: 'costs-table', title: 'Costs by workshop' },
  { testId: 'costs-cards', title: 'Costs by workshop in a narrow box' },
  {
    testId: 'costs-one-heading',
    title: 'Costs by workshop with one heading each',
  },
  { testId: 'costs-by-state', title: 'Costs by workshop and state' },
])('GroupedTables, the title of $testId', ({ testId, title }) => {
  it('shows its title over a table of that name', () => {
    const box = within(screen.getByTestId(testId));

    expect(box.getByRole('table', { name: title })).toBeDefined();
    expect(box.getByRole('heading', { name: title })).toBeDefined();
  });
});

describe.each([{ testId: 'costs-table' }, { testId: 'costs-cards' }])(
  'GroupedTables, $testId',
  ({ testId }) => {
    it('names the column each measure adds up', () => {
      expect(
        within(screen.getByTestId(testId))
          .getAllByRole('columnheader')
          .map(
            (header) => header.getAttribute('aria-label') ?? header.textContent,
          ),
      ).toStrictEqual(['Workshop', 'Paid Sum', 'Paid Count', 'Deposit Sum']);
    });

    it('writes the sums in euros and the count as a number', () => {
      expect(rowsOf(testId)).toStrictEqual([
        [
          'WorkshopHarbour',
          'Sum of Paid€ 4,408.00',
          'Count of Paid3',
          'Sum of Deposit€ 500.00',
        ],
        [
          'WorkshopStation',
          'Sum of Paid€ 12.50',
          'Count of Paid1',
          'Sum of Deposit€ 12.50',
        ],
        [
          'WorkshopGrand total',
          'Sum of Paid€ 4,420.50',
          'Count of Paid4',
          'Sum of Deposit€ 512.50',
        ],
      ]);
    });
  },
);

describe('GroupedTables, costs-one-heading', () => {
  it('heads each sum with the name of its column alone', () => {
    const box = within(screen.getByTestId('costs-one-heading'));

    expect(textsOf(box.getAllByTestId('table-header-label'))).toStrictEqual([
      'Workshop',
      'Paid',
      'Deposit',
    ]);
    expect(box.queryAllByTestId('table-header-band')).toHaveLength(0);
    expect(
      box.getByRole('columnheader', { name: 'Sum of Deposit' }),
    ).toBeDefined();
  });

  it('shows the sums of each workshop', () => {
    expect(rowsOf('costs-one-heading')).toStrictEqual([
      ['WorkshopHarbour(3)3 rows', 'Paid€ 4,408.00', 'Deposit€ 500.00'],
      ['WorkshopStation(1)1 row', 'Paid€ 12.50', 'Deposit€ 12.50'],
      ['WorkshopGrand total(4)4 rows', 'Paid€ 4,420.50', 'Deposit€ 512.50'],
    ]);
  });
});

describe('GroupedTables, costs-by-state', () => {
  it('has a subtotal that repeats the one state above it', async () => {
    const rows = await STATE_COSTS;
    const [state, subtotal] = rows
      .slice(3, 5)
      .map(({ tableGroup }) => tableGroup);

    expect(subtotal?.isSubtotal).toBe(true);
    expect(subtotal?.aggregates).toStrictEqual(state?.aggregates);
  });

  it('leaves out the subtotal of a workshop with one state', () => {
    expect(rowsOf('costs-by-state')).toStrictEqual([
      [
        'WorkshopHarbour',
        'StateRepaired(2)2 rows',
        'Paid€ 4,008.00',
        'Deposit€ 500.00',
      ],
      [
        'WorkshopHarbour',
        'StateWaiting for parts(1)1 row',
        'Paid€ 400.00',
        'Deposit€ 0.00',
      ],
      [
        'WorkshopHarbour total(3)3 rows',
        'State',
        'Paid€ 4,408.00',
        'Deposit€ 500.00',
      ],
      [
        'WorkshopStation',
        'StateRepaired(1)1 row',
        'Paid€ 12.50',
        'Deposit€ 12.50',
      ],
      [
        'WorkshopGrand total(4)4 rows',
        'State',
        'Paid€ 4,420.50',
        'Deposit€ 512.50',
      ],
    ]);
  });
});
