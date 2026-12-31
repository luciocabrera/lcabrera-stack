import type { ActionFunctionArgs } from 'react-router';

import { RouterContextProvider } from 'react-router';
import { expect, it, vi } from 'vite-plus/test';

import type { EnterpriseOrder } from '../config';

import {
  selectOrderById,
  updateOrder,
} from '../.server/enterpriseOrders.service';
import {
  buildSignedInContext,
  buildValidOrderFormFields,
} from '../config/enterpriseOrders.fixtures';
import { action } from './edit-order.action';

vi.mock('../.server/enterpriseOrders.service', () => ({
  selectOrderById: vi.fn(),
  updateOrder: vi.fn(async () => ({ order_id: 7 })),
}));

const existing = { order_id: 7 } as EnterpriseOrder;

type RunArgs = {
  readonly context?: RouterContextProvider;
  readonly fields: Record<string, string>;
  readonly orderId: string;
  readonly search?: string;
};

const run = ({
  context = buildSignedInContext(),
  fields,
  orderId,
  search = '',
}: RunArgs) =>
  action({
    context,
    params: { orderId },
    request: new Request(
      `http://localhost/enterprise-orders/edit/${orderId}${search}`,
      { body: new URLSearchParams(fields), method: 'POST' },
    ),
  } as unknown as ActionFunctionArgs);

it('recomputes totals, updates and redirects to the view', async () => {
  vi.mocked(selectOrderById).mockResolvedValueOnce(existing);

  const result = await run({
    fields: buildValidOrderFormFields(),
    orderId: '7',
  });

  expect(result).toBeInstanceOf(Response);
  expect((result as Response).headers.get('Location')).toBe(
    '/enterprise-orders/view/7',
  );
  const values = vi.mocked(updateOrder).mock.calls[0]?.[0].values;
  expect(values?.total_amount).toBe(199.4);
  expect(values?.last_modified_by).toBe('demo@example.com');
  expect(values).not.toHaveProperty('order_id');
});

it('keeps the search string of the list in the redirect', async () => {
  vi.mocked(selectOrderById).mockResolvedValueOnce(existing);

  const result = await run({
    fields: buildValidOrderFormFields(),
    orderId: '7',
    search: '?sorting=a',
  });

  expect((result as Response).headers.get('Location')).toBe(
    '/enterprise-orders/view/7?sorting=a',
  );
});

it('records the system as the author when nobody is signed in', async () => {
  vi.mocked(selectOrderById).mockResolvedValueOnce(existing);

  await run({
    context: new RouterContextProvider(),
    fields: buildValidOrderFormFields(),
    orderId: '7',
  });

  const values = vi.mocked(updateOrder).mock.calls[0]?.[0].values;
  expect(values?.last_modified_by).toBe('system');
});

it('throws a 404 when the target order is gone', async () => {
  vi.mocked(selectOrderById).mockResolvedValueOnce(undefined);

  await expect(
    run({ fields: buildValidOrderFormFields(), orderId: '7' }),
  ).rejects.toMatchObject({
    init: { status: 404 },
  });
});

it('returns field errors for an invalid submission', async () => {
  vi.mocked(selectOrderById).mockResolvedValueOnce(existing);

  const result = await run({
    fields: { ...buildValidOrderFormFields(), quantity: '0' },
    orderId: '7',
  });

  expect(result).toStrictEqual({
    errors: { quantity: 'Quantity must be at least 1.' },
  });
  expect(updateOrder).not.toHaveBeenCalled();
});
