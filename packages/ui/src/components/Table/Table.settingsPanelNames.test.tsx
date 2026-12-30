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

const panelName = () =>
  screen.getByTestId('side-panel').getAttribute('aria-label');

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

describe('the names in the table settings panels', () => {
  it('names the table settings drawer and its tabs', async () => {
    renderOrders();
    await press(screen.getByRole('button', { name: 'Table settings' }));

    expect(panelName()).toBe('Table Settings');
    expect(tabListNames()).toStrictEqual(['Settings tabs']);
  });

  it('names the column settings drawer after its column, and its tabs', async () => {
    renderOrders();
    await press(
      screen.getByRole('button', { name: 'Reference column actions' }),
    );
    await press(screen.getByText('Manage Column'));

    expect(panelName()).toBe('Reference');
    expect(tabListNames()).toStrictEqual(['Settings tabs']);
  });
});
