// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { ViewTables } from './ViewTables.component';

const readViews = () =>
  screen
    .getAllByRole<HTMLSelectElement>('combobox', { name: 'View' })
    .map(({ value }) => value);

beforeEach(() => {
  const Stub = createRoutesStub([
    { Component: ViewTables, path: '/' },
    {
      action: () => new Response(undefined, { status: 204 }),
      path: '/_action/persist-cookie',
    },
  ]);

  render(<Stub />);
});

afterEach(cleanup);

describe('ViewTables', () => {
  it('shows the repairs in both tables, with a note in the first', () => {
    for (const name of ['Repairs', 'Repairs in a narrow box']) {
      const table = screen.getByRole('table', { name });

      expect(
        [...table.querySelectorAll(':scope > tbody > tr')].map(
          (row) => row.querySelector(':scope > td')?.textContent,
        ),
      ).toStrictEqual(['Oak chair', 'Garden gate', 'Sailcloth']);
    }

    expect(screen.getAllByRole('textbox', { name: /^Note for/u })).toHaveLength(
      3,
    );
  });

  it('changes the view of one table and not of the other', () => {
    expect(readViews()).toStrictEqual(['adaptive', 'adaptive']);

    const [first] = screen.getAllByRole('combobox', { name: 'View' });

    if (first === undefined) throw new Error('No view control is rendered.');

    fireEvent.change(first, { target: { value: 'cards' } });

    expect(readViews()).toStrictEqual(['cards', 'adaptive']);
  });
});
