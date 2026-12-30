import type { Locator } from '@playwright/test';

import { expect, test as it } from '@playwright/test';

import { openTableCards } from './table-cards';

const readGaps = (cells: Locator) =>
  cells.evaluateAll((elements) =>
    elements.map((element) => {
      const range = document.createRange();
      const cell = element.getBoundingClientRect();

      range.selectNodeContents(element);

      const text = [...range.getClientRects()].findLast(
        ({ width }) => width > 0,
      );

      if (text === undefined) throw new Error('The cell draws nothing.');

      return Math.round(cell.right - text.right);
    }),
  );

it('lines the measures of a group up at the end of their columns', async ({
  page,
}) => {
  await openTableCards({ page });

  const costs = page.getByTestId('costs-table');
  const measures = costs.locator('tbody td:not([data-column-key="workshop"])');

  await expect(measures).toHaveCount(9);
  await expect(measures.first()).toHaveText(/^Sum of Paid€\s?4,408\.00$/u);

  const gaps = await readGaps(measures);

  expect(Math.max(...gaps)).toBeLessThanOrEqual(24);
});

it('draws the measures of a group on cards in their own unit', async ({
  page,
}) => {
  await openTableCards({ page, width: 390 });

  const total = page.getByTestId('costs-cards').getByRole('row').last();

  await expect(total).toContainText(/Sum of Paid\s*€\s?4,420\.50/u);
  await expect(total).toContainText(/Sum of Deposit\s*€\s?512\.50/u);
});
