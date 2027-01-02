// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { ViewTables } from './ViewTables.component';
import { REPAIR_COLUMNS } from './ViewTables.constants';

const openMenu = (index: number) => {
  const button = screen.getAllByRole('button', { name: 'Table settings' })[
    index
  ];

  if (button === undefined) throw new Error('No settings button is rendered.');

  fireEvent.click(button);
};

const readView = () =>
  screen
    .getAllByRole<HTMLInputElement>('radio', { hidden: true })
    .find(({ checked }) => checked)?.value;

beforeAll(() => {
  Object.assign(HTMLElement.prototype, {
    hidePopover: () => undefined,
    showPopover: () => undefined,
  });
});

const renderTables = () => {
  const Stub = createRoutesStub([
    { Component: ViewTables, path: '/' },
    {
      action: () => new Response(undefined, { status: 204 }),
      path: '/_action/persist-cookie',
    },
  ]);

  render(<Stub />);
};

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1200);
  renderTables();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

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

  it('starts the first table in the order of the promised days', () => {
    expect(
      screen.getByRole<HTMLSelectElement>('combobox', { name: 'Sort by' })
        .value,
    ).toBe('promisedOn');
  });

  it('changes the view of one table and not of the other', () => {
    openMenu(0);
    expect(readView()).toBe('adaptive');

    fireEvent.click(
      screen.getByRole('radio', { hidden: true, name: /^Cards/u }),
    );
    expect(readView()).toBe('cards');

    cleanup();
    renderTables();
    openMenu(1);
    expect(readView()).toBe('adaptive');
  });
});
