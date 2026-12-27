import type { LoaderFunctionArgs } from 'react-router';

import { expect, it, vi } from 'vite-plus/test';

import { selectOrderById } from '../.server/enterpriseOrders.service';
import { toOrderFormValues } from '../.server/toOrderFormValues.util';
import { buildStoredOrder } from '../config/enterpriseOrders.fixtures';
import { loader } from './edit-order.loader';

vi.mock('../.server/enterpriseOrders.service', () => ({
  selectOrderById: vi.fn(),
}));

const run = (orderId: string | undefined) =>
  loader({ params: { orderId } } as unknown as LoaderFunctionArgs);

it('returns the form values of the order for a valid id', async () => {
  const order = buildStoredOrder({ order_id: 7 });
  vi.mocked(selectOrderById).mockResolvedValueOnce(order);

  const result = await run('7');

  expect(result).toStrictEqual({ order: toOrderFormValues(order) });
  expect(selectOrderById).toHaveBeenCalledWith(7);
});

it('throws a 404 when the order does not exist', async () => {
  vi.mocked(selectOrderById).mockResolvedValueOnce(undefined);

  await expect(run('999')).rejects.toMatchObject({ init: { status: 404 } });
});

it('throws for an invalid id param', async () => {
  await expect(run('abc')).rejects.toBeDefined();
});
