// @vitest-environment jsdom

import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { GroupedTables } from './GroupedTables.component';

beforeEach(async () => {
  const Stub = createRoutesStub([{ Component: GroupedTables, path: '/' }]);

  await act(async () => {
    render(<Stub />);
  });
});

afterEach(cleanup);

describe('GroupedTables', () => {
  it.each(['costs-table', 'costs-cards'])(
    'writes the sums of %s in euros and the count as a number',
    (testId) => {
      const total = within(screen.getByTestId(testId))
        .getAllByTestId('table-group-header-row')
        .at(-1);

      expect(total?.textContent).toMatch(/€\s?4,420\.50/u);
      expect(total?.textContent).toMatch(/€\s?512\.50/u);
      expect(total?.textContent).not.toContain('442,050');
    },
  );
});
