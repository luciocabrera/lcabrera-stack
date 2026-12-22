import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { Actor } from './db.types.ts';

import { fakeTx as tx } from '../testing/fakeTransaction.service.ts';
import { setActor } from './set-actor.util.ts';
import { withActor } from './with-actor.util.ts';
import { withTransaction } from './with-transaction.util.ts';

vi.mock(
  './with-transaction.util.ts',
  () => import('../testing/fakeTransaction.service.ts'),
);
vi.mock('./set-actor.util.ts', () => ({ setActor: vi.fn() }));

const TENANT = '0198c0de-0000-7000-8000-00000000000a';
const actor: Actor = {
  id: '0198c0de-0000-7000-8000-000000000002',
  kind: 'user',
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('withActor', () => {
  it('sets the actor and the tenant on the transaction, then runs on it', async () => {
    const run = vi.fn(async () => {
      expect(setActor).toHaveBeenCalledWith({ actor, tenantId: TENANT, tx });

      return 7;
    });

    await expect(withActor({ actor, run, tenantId: TENANT })).resolves.toBe(7);
    expect(run).toHaveBeenCalledWith(tx);
  });

  it('does not run when setActor refuses', async () => {
    const run = vi.fn();
    vi.mocked(setActor).mockRejectedValueOnce(new Error('another tenant'));

    await expect(withActor({ actor, run, tenantId: TENANT })).rejects.toThrow(
      'another tenant',
    );
    expect(run).not.toHaveBeenCalled();
  });

  it.each([
    {
      given: actor,
      message: 'tenantId must be a uuid.',
      name: 'a tenant key',
      tenantId: 'acme',
    },
    {
      given: actor,
      message: 'tenantId must be a uuid.',
      name: 'a missing tenant',
      tenantId: undefined as unknown as string,
    },
    {
      given: { id: 'nightly-import', kind: 'user' } as Actor,
      message: 'a user must have a uuid id',
      name: 'a user id that is not a uuid',
      tenantId: TENANT,
    },
  ])(
    'throws on $name before it opens a transaction',
    async ({ given, message, tenantId }) => {
      await expect(
        withActor({ actor: given, run: vi.fn(), tenantId }),
      ).rejects.toThrow(message);
      expect(withTransaction).not.toHaveBeenCalled();
    },
  );
});
