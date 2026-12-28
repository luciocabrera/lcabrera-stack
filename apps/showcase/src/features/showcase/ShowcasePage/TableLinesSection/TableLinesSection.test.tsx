// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { TableLinesSection } from './TableLinesSection.component';

const TITLES = ['Changes', 'Changes in a narrow box'];

const readRows = (name: string) =>
  [
    ...screen
      .getByRole('table', { name })
      .querySelectorAll<HTMLElement>(':scope > tbody'),
  ].map((row) =>
    [...row.querySelectorAll(':scope > tr')].map((line) =>
      [...line.querySelectorAll(':scope > td')].map((cell) => cell.textContent),
    ),
  );

const readLineCounts = (name: string) =>
  readRows(name).map((lines) => lines.length);

const getToggle = () => {
  const [toggle] = screen.getAllByRole('button', {
    name: 'All changes of S-3',
  });

  if (toggle === undefined) throw new Error('There is no toggle.');

  return toggle;
};

beforeEach(() => {
  render(<TableLinesSection />);
});

afterEach(cleanup);

describe('TableLinesSection', () => {
  it('shows each save once, with its first changes as lines', () => {
    expect(
      screen.getByRole('heading', { name: 'Table with several lines per row' }),
    ).toBeTruthy();

    for (const title of TITLES)
      expect(readRows(title)).toStrictEqual([
        [
          [
            'S-3',
            'Jan 5, 2027',
            'Robin de Vries',
            'Status',
            'BeforeOn its way',
            'AfterDelivered',
          ],
          [
            'Notes',
            '',
            'AfterLeft with the neighbours at number 12, who signed for it',
          ],
          ['Show all'],
        ],
        [
          [
            'S-2',
            'Jan 3, 2027',
            'Sam Okafor',
            'Route',
            'BeforeSouth',
            'AfterNorth',
          ],
        ],
        [
          [
            'S-1',
            'Jan 2, 2027',
            'Alex Moreau',
            'Total',
            'Before42.00',
            'After48.50',
          ],
          ['Notes', 'BeforeGift wrap', ''],
        ],
      ]);
  });

  it('shows all changes of a save and hides them again', () => {
    expect(getToggle().getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(getToggle());

    expect(TITLES.map((title) => readLineCounts(title))).toStrictEqual([
      [4, 1, 2],
      [4, 1, 2],
    ]);
    expect(TITLES.map((title) => readRows(title)[0]?.[2])).toStrictEqual([
      ['Delivery date', 'Before2027-01-04', 'After2027-01-05'],
      ['Delivery date', 'Before2027-01-04', 'After2027-01-05'],
    ]);
    expect(getToggle().getAttribute('aria-expanded')).toBe('true');
    expect(getToggle().textContent).toBe('Show fewer');

    fireEvent.click(getToggle());
    expect(readLineCounts('Changes')).toStrictEqual([3, 1, 2]);
  });

  it('keeps room for the label of the column with the shortest values', () => {
    const [before, after] = ['Before', 'After'].map(
      (label) =>
        screen
          .getAllByTestId('table-header-label')
          .find(({ textContent }) => textContent === label)?.className,
    );

    expect(before).toBeDefined();
    expect(before).not.toBe(after);
  });

  it('names every column', () => {
    const [table] = screen.getAllByRole('table');

    if (table === undefined) throw new Error('No table is rendered.');

    expect(
      within(table)
        .getAllByRole('columnheader')
        .map(({ textContent }) => textContent),
    ).toStrictEqual(['Id', 'Saved on', 'Person', 'Field', 'Before', 'After']);
  });
});
