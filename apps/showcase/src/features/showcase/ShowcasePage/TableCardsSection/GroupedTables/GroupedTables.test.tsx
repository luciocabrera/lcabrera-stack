// @vitest-environment jsdom

import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { GroupedTables } from './GroupedTables.component';

const textsOf = (elements: readonly HTMLElement[]) =>
  elements.map(({ textContent }) => textContent.replaceAll(/\s/gu, ' '));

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
])('GroupedTables, $testId', ({ testId, title }) => {
  it('shows its title over a table of that name', () => {
    const box = within(screen.getByTestId(testId));

    expect(box.getByRole('table', { name: title })).toBeDefined();
    expect(box.getByRole('heading', { name: title })).toBeDefined();
  });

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
    const rows = within(screen.getByTestId(testId)).getAllByTestId(
      'table-group-header-row',
    );

    expect(
      rows.map((row) => textsOf(within(row).getAllByRole('cell'))),
    ).toStrictEqual([
      ['WorkshopHarbour', 'Sum€ 4,408.00', 'Count3', 'Sum€ 500.00'],
      ['WorkshopStation', 'Sum€ 12.50', 'Count1', 'Sum€ 12.50'],
      ['WorkshopGrand total', 'Sum€ 4,420.50', 'Count4', 'Sum€ 512.50'],
    ]);
  });
});
