// @vitest-environment jsdom

import { act, cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableColumn } from './Table.types';

import { Table } from './Table.component';

type Row = {
  readonly id: string;
  readonly tags: readonly string[];
};

const ROWS: readonly Row[] = [{ id: 'one', tags: ['new', 'sale'] }];

const setup = () => {
  const { promise, resolve } = Promise.withResolvers<readonly Row[]>();
  const renderTags = vi.fn((row: Row) => row.tags.join(', '));
  const columns: readonly TableColumn<Row>[] = [
    { key: 'id', label: 'Id' },
    { key: 'tags', label: 'Tags', render: renderTags },
  ];
  const element = (
    <Table columns={columns} layout='static' response={promise} title='Items' />
  );

  render(
    <RouterProvider router={createMemoryRouter([{ element, path: '/' }])} />,
  );

  return { renderTags, resolve };
};

afterEach(cleanup);

describe('Table while its rows are a pending promise', () => {
  it('draws loading rows without calling render, then renders the real ones', async () => {
    const { renderTags, resolve } = setup();
    await act(async () => undefined);

    expect(screen.getAllByRole('row').length).toBeGreaterThan(1);
    expect(renderTags).not.toHaveBeenCalled();

    await act(async () => {
      resolve(ROWS);
    });

    expect(screen.getByText('new, sale')).toBeDefined();
    expect(renderTags.mock.calls.every(([row]) => row === ROWS[0])).toBe(true);
  });
});
