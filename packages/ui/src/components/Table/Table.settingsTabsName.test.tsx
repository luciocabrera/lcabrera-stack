// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vite-plus/test';

import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import { Table } from './Table.component';

beforeAll(stubPopoverAndDialog);

afterEach(cleanup);

const tabListNames = () =>
  screen
    .getAllByRole('tablist')
    .map((tabList) => tabList.getAttribute('aria-label'));

const renderOrders = () =>
  render(
    <Table
      columns={[{ dataType: 'string', key: 'reference', label: 'Reference' }]}
      features={{ settings: true }}
      response={[{ reference: 'A-1' }]}
      title='Orders'
    />,
  );

const press = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};

describe('Table settings tab strips', () => {
  it('names the tabs of the table settings drawer as settings tabs', async () => {
    renderOrders();
    await press(screen.getByRole('button', { name: 'Table settings' }));

    expect(tabListNames()).toStrictEqual(['Settings tabs']);
  });

  it('names the tabs of the column settings drawer as settings tabs', async () => {
    renderOrders();
    await press(
      screen.getByRole('button', { name: 'Reference column actions' }),
    );
    await press(screen.getByText('Manage Column'));

    expect(tabListNames()).toStrictEqual(['Settings tabs']);
  });
});
