import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { withTransaction } from '../db/with-transaction.util.ts';
import { fakeTx } from '../testing/fakeTransaction.service.ts';
import { definePermissions } from './define-permissions.util.ts';
import { syncPermissions } from './sync-permissions.util.ts';
import { writePermissions } from './write-permissions.util.ts';

vi.mock(
  '../db/with-transaction.util.ts',
  () => import('../testing/fakeTransaction.service.ts'),
);
vi.mock('./write-permissions.util.ts', () => ({ writePermissions: vi.fn() }));

const permissions = definePermissions({ notes: ['read'] });
const result = { added: ['read_notes'], retired: [], updated: [] };
const tx = { query: vi.fn() } as unknown as TransactionClient;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(writePermissions).mockResolvedValue(result);
});

describe('syncPermissions', () => {
  it('writes on the transaction it is given, opening none', async () => {
    await expect(
      syncPermissions({ permissions, schema: 'app', tx }),
    ).resolves.toBe(result);
    expect(writePermissions).toHaveBeenCalledExactlyOnceWith({
      permissions,
      target: '"app"."permissions"',
      tx,
    });
    expect(withTransaction).not.toHaveBeenCalled();
  });

  it('opens a transaction of its own without one', async () => {
    await expect(
      syncPermissions({ permissions, schema: 'tenant_data' }),
    ).resolves.toBe(result);
    expect(withTransaction).toHaveBeenCalledOnce();
    expect(writePermissions).toHaveBeenCalledExactlyOnceWith({
      permissions,
      target: '"tenant_data"."permissions"',
      tx: fakeTx,
    });
  });

  it('refuses an unsafe schema before it borrows a connection', async () => {
    await expect(
      syncPermissions({ permissions, schema: 'app; DROP TABLE x' }),
    ).rejects.toThrow('Unsafe identifier: "app; DROP TABLE x"');
    expect(withTransaction).not.toHaveBeenCalled();
    expect(writePermissions).not.toHaveBeenCalled();
  });
});
