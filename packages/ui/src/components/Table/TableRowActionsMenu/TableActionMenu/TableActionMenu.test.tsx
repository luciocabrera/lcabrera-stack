// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TableActionMenu } from './TableActionMenu.component';

afterEach(cleanup);

describe('TableActionMenu', () => {
  it('names the record in every action it offers', () => {
    const onDelete = vi.fn();
    render(
      <MemoryRouter>
        <TableActionMenu
          crud={{ delete: true, read: true, update: true }}
          onDelete={onDelete}
          resolvedTitleSingular='Order'
          rowId='7'
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: 'View Order' }).getAttribute('href'),
    ).toBe('/view/7');
    expect(
      screen.getByRole('link', { name: 'Edit Order' }).getAttribute('href'),
    ).toBe('/edit/7');

    fireEvent.click(screen.getByRole('button', { name: 'Delete Order' }));

    expect(onDelete).toHaveBeenCalledOnce();
  });
});
