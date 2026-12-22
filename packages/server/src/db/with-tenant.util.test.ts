import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { fakeTx as tx } from '../testing/fakeTransaction.service.ts';
import { setTenant } from './set-tenant.util.ts';
import { withTenant } from './with-tenant.util.ts';
import { withTransaction } from './with-transaction.util.ts';

vi.mock(
  './with-transaction.util.ts',
  () => import('../testing/fakeTransaction.service.ts'),
);
vi.mock('./set-tenant.util.ts', () => ({ setTenant: vi.fn() }));

const TENANT = '0198c0de-0000-7000-8000-00000000000a';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('withTenant', () => {
  it('sets the tenant on the transaction before the run, and returns its result', async () => {
    const order: string[] = [];
    vi.mocked(setTenant).mockImplementationOnce(async () => {
      order.push('tenant');
    });

    const result = await withTenant({
      run: async (given) => {
        order.push(given === tx ? 'run on tx' : 'run elsewhere');

        return 'done';
      },
      tenantId: TENANT,
    });

    expect(result).toBe('done');
    expect(order).toEqual(['tenant', 'run on tx']);
    expect(setTenant).toHaveBeenCalledWith({ tenantId: TENANT, tx });
  });

  it('does not run when the tenant cannot be set', async () => {
    const run = vi.fn();
    vi.mocked(setTenant).mockRejectedValueOnce(new Error('another tenant'));

    await expect(withTenant({ run, tenantId: TENANT })).rejects.toThrow(
      'another tenant',
    );
    expect(run).not.toHaveBeenCalled();
  });

  it.each([undefined as unknown as string, 'acme'])(
    'throws on the tenant %s before it opens a transaction',
    async (tenantId) => {
      await expect(withTenant({ run: vi.fn(), tenantId })).rejects.toThrow(
        new RangeError('tenantId must be a uuid.'),
      );
      expect(withTransaction).not.toHaveBeenCalled();
    },
  );
});
