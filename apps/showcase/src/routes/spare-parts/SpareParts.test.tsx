// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import * as spareParts from './root';
import { SPARE_PART_COLUMNS, SPARE_PARTS } from './SpareParts.constants';

const Stub = createRoutesStub([
  { Component: spareParts.default, path: '/spare-parts' },
]);

afterEach(cleanup);

describe('spare parts route', () => {
  it('holds links, a field and a button in the cells of a grid', async () => {
    await act(async () => {
      render(<Stub initialEntries={['/spare-parts']} />);
    });

    expect(screen.getByRole('grid', { name: 'Spare parts' })).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Part 1' }).getAttribute('href'),
    ).toBe('/swatches?part=1');
    expect(
      screen
        .getAllByRole('link', { name: 'Supplier 1' })[0]
        ?.getAttribute('href'),
    ).toBe('/loans');
    expect(
      screen.getByRole<HTMLInputElement>('textbox', { name: 'Count of Part 2' })
        .value,
    ).toBe('7');
    expect(screen.getByRole('button', { name: 'Save Part 2' })).toBeTruthy();
    expect(
      screen.getAllByRole('columnheader').map((header) => header.textContent),
    ).toEqual(['Number', 'Part', 'Supplier', 'Count']);
    expect(spareParts.meta()).toEqual([
      { title: 'Spare parts - Data Dashboard' },
    ]);
  });

  it('has parts of nine suppliers, each with a number of its own', () => {
    expect(new Set(SPARE_PARTS.map(({ supplier }) => supplier)).size).toBe(9);
    expect(SPARE_PARTS[9]?.supplier).toBe('Supplier 1');
    expect(SPARE_PART_COLUMNS.find((column) => column.isPrimaryKey)?.key).toBe(
      'id',
    );
  });
});
