// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table/Table.types';

import { tabSequence } from '#ui/utils/tests/tabSequence.util';

import { Table } from './Table.component';

type Row = { readonly city: string; readonly id: number };

const COLUMNS: readonly TableColumn<Row>[] = [
  { isPrimaryKey: true, isSortable: true, key: 'id', label: 'Id' },
  { isSortable: true, key: 'city', label: 'City' },
];

const ROWS: readonly Row[] = [
  { city: 'Lisbon', id: 1 },
  { city: 'Utrecht', id: 2 },
];

const renderTable = (response: readonly Row[] = ROWS) =>
  render(
    <>
      <button type='button'>before</button>
      <Table columns={COLUMNS} response={response} />
      <button type='button'>after</button>
    </>,
  );

const pressTab = (step: -1 | 1 = 1) => {
  const { activeElement } = document;
  const stops = tabSequence(document.body);
  const active = [...document.querySelectorAll('*')];
  const position = active.indexOf(activeElement as Element);
  const ahead = stops.filter((stop) =>
    step === 1
      ? active.indexOf(stop) > position
      : active.indexOf(stop) < position,
  );

  act(() => {
    ahead.at(step === 1 ? 0 : -1)?.focus();
  });

  return document.activeElement;
};

const focusButton = (name: string) => {
  act(() => {
    screen.getByRole('button', { name }).focus();
  });
};

const pressTabUntil = ({
  isDone,
  step,
}: {
  readonly isDone: (element: Element | null) => boolean;
  readonly step?: -1 | 1;
}) => {
  const visited: (Element | null)[] = [];

  do visited.push(pressTab(step));
  while (!isDone(visited.at(-1) ?? null) && visited.length < 30);

  return visited;
};

const isCell = (element: Element | null) =>
  element?.getAttribute('role') === 'gridcell';

const isInHeader = (element: Element | null) =>
  element !== null && element.closest('thead') !== null;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Table tab order between its header and its body', () => {
  it('visits every header control before the first cell, going forward', () => {
    renderTable();
    const headerStops = tabSequence(
      screen.getByTestId('table').querySelector('thead') as HTMLElement,
    );
    focusButton('before');

    const visited = pressTabUntil({ isDone: isCell });

    expect(headerStops.length).toBeGreaterThanOrEqual(COLUMNS.length);
    expect(visited.filter((stop) => isInHeader(stop))).toStrictEqual(
      headerStops,
    );
    expect(visited.at(-1)?.textContent).toBe('1');
    expect(pressTab()?.textContent).toBe('after');
  });

  it('goes back from the cell to the header, and out before the table', () => {
    renderTable();
    focusButton('before');
    pressTabUntil({ isDone: isCell });

    expect(isInHeader(pressTab(-1))).toBe(true);
    const visited = pressTabUntil({
      isDone: (element) => !isInHeader(element),
      step: -1,
    });

    expect(visited.at(-1)?.closest('table')).toBeNull();
  });

  it('enters the body first when it comes back from after the table', () => {
    renderTable();
    focusButton('after');

    expect(isCell(pressTab(-1))).toBe(true);
  });

  it('comes back to the cell it left after a visit to the header', () => {
    renderTable();
    act(() => {
      screen.getByRole('gridcell', { name: 'Utrecht' }).focus();
    });

    expect(isInHeader(pressTab(-1))).toBe(true);
    expect(pressTab()?.textContent).toBe('Utrecht');
  });

  it('stays on the first cell when a pointer focuses it, wherever focus was', () => {
    renderTable();
    act(() => {
      screen.getByRole('gridcell', { name: 'Utrecht' }).focus();
    });
    focusButton('before');

    const firstCell = screen.getByRole('gridcell', { name: '1' });
    vi.spyOn(firstCell, 'matches').mockReturnValue(false);
    act(() => {
      firstCell.focus();
    });

    expect(document.activeElement).toBe(firstCell);
  });

  it('keeps the grid itself as the stop while it has no rows', () => {
    renderTable([]);

    const table = screen.getByTestId('table');

    act(() => {
      table.focus();
    });

    expect(document.activeElement).toBe(table);
    expect(table.tabIndex).toBe(0);
    expect(screen.getByTestId('table-body').hasAttribute('tabindex')).toBe(
      false,
    );
  });
});
