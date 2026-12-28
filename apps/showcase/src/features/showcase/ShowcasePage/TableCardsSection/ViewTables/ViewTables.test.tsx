// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { ViewTables } from './ViewTables.component';
import { REPAIR_COLUMNS } from './ViewTables.constants';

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
  it('shows the repairs in both tables', () => {
    for (const name of ['Repairs', 'Repairs in a narrow box']) {
      const table = screen.getByRole('table', { name });

      expect(
        [...table.querySelectorAll(':scope > tbody > tr')].map((row) =>
          [...row.querySelectorAll(':scope > td')]
            .slice(0, REPAIR_COLUMNS.length)
            .map(({ textContent }) => textContent),
        ),
      ).toStrictEqual([
        [
          'Oak chair',
          'CustomerRobin de Vries',
          'BenchWood',
          'Promised onJan 11, 2027',
          'Price$ 85.00',
        ],
        [
          'Garden gate',
          'CustomerSam Okafor',
          'BenchMetal',
          'Promised onJan 14, 2027',
          'Price$ 140.50',
        ],
        [
          'Sailcloth',
          'CustomerAlex Moreau',
          'BenchTextile',
          'Promised onJan 18, 2027',
          'Price$ 62.00',
        ],
      ]);
    }

    expect(
      REPAIR_COLUMNS.filter(({ isPrimaryKey }) => isPrimaryKey).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['item']);
  });

  it('has an empty note for each repair, a title and a sort list in the first table only', () => {
    expect(
      screen
        .getAllByRole<HTMLInputElement>('textbox')
        .map((note) => [note.getAttribute('aria-label'), note.value]),
    ).toStrictEqual([
      ['Note for Oak chair', ''],
      ['Note for Garden gate', ''],
      ['Note for Sailcloth', ''],
    ]);
    expect(
      screen.getAllByRole('columnheader').map(({ textContent }) => textContent),
    ).toStrictEqual([
      ...['Item', 'Customer', 'Bench', 'Promised on', 'Price', 'Note'].map(
        (label) => `${label}${label} column actions`,
      ),
      'Item',
      'Customer',
      'Bench',
      'Promised on',
      'Price',
    ]);
    expect(screen.getAllByRole('combobox', { name: 'Sort by' })).toHaveLength(
      1,
    );
    expect(screen.getAllByText('Repairs')).toHaveLength(1);
    expect(screen.queryAllByText('Repairs in a narrow box')).toHaveLength(0);
  });

  it('changes the view of one table and not of the other', () => {
    expect(readViews()).toStrictEqual(['adaptive', 'adaptive']);

    const [first] = screen.getAllByRole('combobox', { name: 'View' });

    if (first === undefined) throw new Error('No view control is rendered.');

    fireEvent.change(first, { target: { value: 'cards' } });

    expect(readViews()).toStrictEqual(['cards', 'adaptive']);
  });
});
