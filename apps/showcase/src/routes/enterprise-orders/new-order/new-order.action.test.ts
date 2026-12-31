import type { ActionFunctionArgs } from 'react-router';

import { RouterContextProvider } from 'react-router';
import { expect, it, vi } from 'vite-plus/test';

import {
  getNextOrderId,
  insertOrder,
} from '../.server/enterpriseOrders.service';
import {
  buildSignedInContext,
  buildValidOrderFormFields,
} from '../config/enterpriseOrders.fixtures';
import { action } from './new-order.action';

vi.mock('../.server/enterpriseOrders.service', () => ({
  getNextOrderId: vi.fn(async () => 8),
  insertOrder: vi.fn(async () => ({ order_id: 8 })),
}));

type RunArgs = {
  readonly context?: RouterContextProvider;
  readonly fields: Record<string, string>;
  readonly search?: string;
};

const buildRequest = ({
  fields,
  search = '',
}: Pick<RunArgs, 'fields' | 'search'>) =>
  new Request(`http://localhost/enterprise-orders/new${search}`, {
    body: new URLSearchParams(fields),
    method: 'POST',
  });

const run = ({ context = buildSignedInContext(), fields, search }: RunArgs) =>
  action({
    context,
    request: buildRequest({ fields, search }),
  } as unknown as ActionFunctionArgs);

it('assigns the id, derives totals and redirects to the new order view', async () => {
  const result = await run({ fields: buildValidOrderFormFields() });

  expect(result).toBeInstanceOf(Response);
  const response = result as Response;
  expect(response.status).toBe(302);
  expect(response.headers.get('Location')).toBe('/enterprise-orders/view/8');

  expect(insertOrder).toHaveBeenCalledOnce();
  const values = vi.mocked(insertOrder).mock.calls[0]?.[0].values;
  expect(values?.order_id).toBe(8);
  expect(values?.order_number).toBe('ORD-00000008');
  expect(values?.total_amount).toBe(199.4);
  expect(values?.last_modified_by).toBe('demo@example.com');
});

it('keeps the search string of the list in the redirect', async () => {
  const result = await run({
    fields: buildValidOrderFormFields(),
    search: '?sorting=a',
  });

  expect((result as Response).headers.get('Location')).toBe(
    '/enterprise-orders/view/8?sorting=a',
  );
});

it('records the system as the author when nobody is signed in', async () => {
  await run({
    context: new RouterContextProvider(),
    fields: buildValidOrderFormFields(),
  });

  const values = vi.mocked(insertOrder).mock.calls[0]?.[0].values;
  expect(values?.last_modified_by).toBe('system');
});

it('returns field errors and does not persist for an invalid submission', async () => {
  const result = await run({
    fields: {
      ...buildValidOrderFormFields(),
      customer_email: 'nope',
    },
  });

  expect(result).toStrictEqual({
    errors: { customer_email: 'Enter a valid email address.' },
  });
  expect(getNextOrderId).not.toHaveBeenCalled();
  expect(insertOrder).not.toHaveBeenCalled();
});
