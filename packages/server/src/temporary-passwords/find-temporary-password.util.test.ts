import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { hashSecret } from '../crypto/hash-secret.util.ts';
import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import { findTemporaryPassword } from './find-temporary-password.util.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

vi.mock('../crypto/is-login-secret-valid.util.ts', async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import('../crypto/is-login-secret-valid.util.ts')
    >();

  return { isLoginSecretValid: vi.fn(original.isLoginSecretValid) };
});

const query = vi.fn();
const PASSWORD = 'amber-cedar-4821';
const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const expiresAt = new Date('2031-01-01T00:00:00Z');
const lookup = { password: PASSWORD, schema: 'app', userId: 7 };

const toRow = ({
  id,
  secret,
  tenantId,
}: {
  readonly id: number;
  readonly secret: string;
  readonly tenantId: string;
}) => ({
  expires_at: expiresAt,
  failed_attempts: id,
  id,
  purpose: 'reset',
  secret_hash: hashSecret({ secret }),
  tenant_id: tenantId,
});

const toCandidate = ({
  id,
  tenantId,
}: {
  readonly id: number;
  readonly tenantId: string;
}) => ({
  expiresAt,
  failedAttempts: id,
  id,
  purpose: 'reset',
  tenantId,
});

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rows: [] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
  vi.mocked(isLoginSecretValid).mockClear();
});

describe('findTemporaryPassword', () => {
  it('reads the live rows through the login function and answers the one the password opens', async () => {
    query.mockResolvedValue({
      rows: [
        toRow({ id: 1, secret: 'other-words-0000', tenantId: TENANT_A }),
        toRow({ id: 2, secret: PASSWORD, tenantId: TENANT_B }),
      ],
    });

    await expect(findTemporaryPassword(lookup)).resolves.toEqual({
      candidates: [
        toCandidate({ id: 1, tenantId: TENANT_A }),
        toCandidate({ id: 2, tenantId: TENANT_B }),
      ],
      match: toCandidate({ id: 2, tenantId: TENANT_B }),
    });
    expect(query.mock.calls).toEqual([
      [
        'SELECT "id", "tenant_id", "secret_hash", "purpose", "expires_at", "failed_attempts" FROM "app".login_temporary_passwords($1)',
        [7],
      ],
    ]);
  });

  it('checks the password against every row, not only until the first match', async () => {
    query.mockResolvedValue({
      rows: [
        toRow({ id: 1, secret: PASSWORD, tenantId: TENANT_A }),
        toRow({ id: 2, secret: 'other-words-0000', tenantId: TENANT_A }),
      ],
    });

    const found = await findTemporaryPassword(lookup);

    expect(found.match).toEqual(toCandidate({ id: 1, tenantId: TENANT_A }));
    expect(isLoginSecretValid).toHaveBeenCalledTimes(2);
  });

  it('answers no match, with the rows to count the wrong try on, for a wrong password', async () => {
    query.mockResolvedValue({
      rows: [toRow({ id: 1, secret: 'other-words-0000', tenantId: TENANT_A })],
    });

    await expect(findTemporaryPassword(lookup)).resolves.toEqual({
      candidates: [toCandidate({ id: 1, tenantId: TENANT_A })],
      match: undefined,
    });
  });

  it('does the work of one check when the person has no live temporary password', async () => {
    await expect(findTemporaryPassword(lookup)).resolves.toEqual({
      candidates: [],
      match: undefined,
    });
    expect(vi.mocked(isLoginSecretValid).mock.calls).toEqual([
      [{ secret: PASSWORD, secretHash: undefined }],
    ]);
  });

  it('runs on the transaction client when tx is passed, not on the pool', async () => {
    const txQuery = vi.fn().mockResolvedValue({ rows: [] });

    await findTemporaryPassword({
      ...lookup,
      tx: { query: txQuery } as unknown as TransactionClient,
    });

    expect(txQuery).toHaveBeenCalledOnce();
    expect(query).not.toHaveBeenCalled();
  });

  it('refuses an unsafe schema name before it reaches the database', async () => {
    await expect(
      findTemporaryPassword({ ...lookup, schema: 'app"' }),
    ).rejects.toThrow('Unsafe identifier');
    expect(query).not.toHaveBeenCalled();
  });
});
