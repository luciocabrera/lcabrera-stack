// @vitest-environment jsdom

import { ThemeProvider } from '@lcabrera/ui/contexts/ThemeContext';
import { mockDialogElement } from '@lcabrera/ui/utils/tests/mockDialogElement.util';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createContext, use } from 'react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vite-plus/test';

import type { EnterpriseOrderValues } from '../config';

import { OrderFormModal } from './OrderFormModal.component';

const dialogRef: { current: { readonly restore: () => void } } = {
  current: { restore: () => {} },
};

beforeEach(() => {
  dialogRef.current = mockDialogElement();
});

afterEach(() => {
  cleanup();
  dialogRef.current.restore();
});

const ModalUnderTestContext = createContext<React.ReactNode>(undefined);

const ModalRoute = () => (
  <ThemeProvider appId='test'>{use(ModalUnderTestContext)}</ThemeProvider>
);

const ListRoute = () => <p>List{useLocation().search}</p>;

type RenderModalArgs = {
  readonly node: React.ReactNode;
  readonly search?: string;
};

const renderModal = ({ node, search = '' }: RenderModalArgs) => {
  const router = createMemoryRouter(
    [
      {
        action: () => ({}),
        Component: ModalRoute,
        path: '/enterprise-orders/new',
      },
      { Component: ListRoute, path: '/enterprise-orders' },
    ],
    { initialEntries: [`/enterprise-orders/new${search}`] },
  );

  render(
    <ModalUnderTestContext value={node}>
      <RouterProvider router={router} />
    </ModalUnderTestContext>,
  );

  return router;
};

it('renders the create Form inside the modal with its tabs and submit action', () => {
  renderModal({
    node: (
      <OrderFormModal
        mode='create'
        submitLabel='Create Order'
        title='New Order'
      />
    ),
  });

  expect(screen.getByText('New Order')).toBeDefined();
  expect(screen.getByText('Customer')).toBeDefined();
  expect(screen.getByText('Order Date')).toBeDefined();
  expect(
    screen.getByRole('button', { hidden: true, name: 'Create Order' }),
  ).toBeDefined();
});

it('renders read-only values and no submit action in view mode', () => {
  const initialValues: Partial<EnterpriseOrderValues> = {
    order_number: 'ORD-00000007',
    priority: 'High',
  };

  renderModal({
    node: (
      <OrderFormModal
        initialValues={initialValues}
        mode='view'
        title='ORD-00000007'
      />
    ),
  });

  expect(screen.getAllByText('ORD-00000007').length).toBeGreaterThan(0);
  expect(
    screen.queryByRole('button', { hidden: true, name: 'Create Order' }),
  ).toBeNull();
  expect(screen.queryAllByRole('textbox', { hidden: true })).toHaveLength(0);
});

it('returns to the list with its search string and its scroll position when it closes', async () => {
  const router = renderModal({
    node: <OrderFormModal mode='view' title='An order' />,
    search: '?sorting=a',
  });

  fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Close' }));

  expect(await screen.findByText('List?sorting=a')).toBeDefined();
  expect(router.state.preventScrollReset).toBe(true);
});

it('cancels to the list with its search string when there is no page to go back to', async () => {
  renderModal({
    node: (
      <OrderFormModal
        mode='create'
        submitLabel='Create Order'
        title='New Order'
      />
    ),
    search: '?sorting=a',
  });

  fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Cancel' }));

  expect(await screen.findByText('List?sorting=a')).toBeDefined();
});
