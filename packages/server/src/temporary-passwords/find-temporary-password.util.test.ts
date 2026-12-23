import type { Pool } from 'pg';

import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';

import { hashSecret } from '../crypto/hash-secret.util.ts';
import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { getPool } from '../db/get-pool.util.ts';
import { findTemporaryPassword } from './find-temporary-password.util.ts';
import { TEMPORARY_PASSWORD_LOOKUP_LIMIT } from './temporary-passwords.constants.ts';

vi.mock('../db/get-pool.util.ts', () => ({ getPool: vi.fn() }));

type CheckSecret = (args: {
  readonly secret: string;
  readonly secretHash: null | string | undefined;
}) => Promise<boolean>;

const { checkSecret, inFlight } = vi.hoisted(() => ({
  checkSecret: { original: undefined as CheckSecret | undefined },
  inFlight: { highest: 0, now: 0 },
}));

vi.mock('../crypto/is-login-secret-valid.util.ts', async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import('../crypto/is-login-secret-valid.util.ts')
    >();
  checkSecret.original = original.isLoginSecretValid;

  return { isLoginSecretValid: vi.fn() };
});

const query = vi.fn();
const PASSWORD = 'amber-cedar-4821';
const TENANT_A = '0198c0de-0000-7000-8000-00000000000a';
const TENANT_B = '0198c0de-0000-7000-8000-00000000000b';
const RIGHT_HASH = hashSecret({ secret: PASSWORD });
const WRONG_HASH = hashSecret({ secret: 'other-words-0000' });
const expiresAt = new Date('2031-01-01T00:00:00Z');
const lookup = { password: PASSWORD, schema: 'app', userId: 7 };

type RowArgs = {
  readonly id: number;
  readonly isRight?: boolean;
  readonly tenantId?: string;
};

const toRow = ({ id, isRight = false, tenantId = TENANT_A }: RowArgs) => ({
  expires_at: expiresAt,
  failed_attempts: id,
  id,
  purpose: 'reset',
  secret_hash: isRight ? RIGHT_HASH : WRONG_HASH,
  tenant_id: tenantId,
});

const toCandidate = ({ id, tenantId = TENANT_A }: RowArgs) => ({
  expiresAt,
  failedAttempts: id,
  id,
  purpose: 'reset',
  tenantId,
});

type ToRowsArgs = {
  readonly count: number;
  readonly rightAt: number;
};

const toRows = ({ count, rightAt }: ToRowsArgs) =>
  Array.from({ length: count }, (_row, index) =>
    toRow({ id: index + 1, isRight: index === rightAt }),
  );

const checkedHashes = () =>
  vi.mocked(isLoginSecretValid).mock.calls.map(([args]) => args.secretHash);

beforeEach(() => {
  query.mockReset().mockResolvedValue({ rows: [] });
  vi.mocked(getPool).mockReturnValue({ query } as unknown as Pool);
  inFlight.highest = 0;
  inFlight.now = 0;
  vi.mocked(isLoginSecretValid)
    .mockReset()
    .mockImplementation(async (args) => {
      inFlight.now += 1;
      inFlight.highest = Math.max(inFlight.highest, inFlight.now);

      try {
        return await (checkSecret.original?.(args) ?? Promise.resolve(false));
      } finally {
        inFlight.now -= 1;
      }
    });
});

describe('findTemporaryPassword', () => {
  it('reads the newest live rows through the login function, up to the bound, and answers the one the password opens', async () => {
    query.mockResolvedValue({
      rows: [
        toRow({ id: 1 }),
        toRow({ id: 2, isRight: true, tenantId: TENANT_B }),
      ],
    });

    await expect(findTemporaryPassword(lookup)).resolves.toEqual({
      candidates: [
        toCandidate({ id: 1 }),
        toCandidate({ id: 2, tenantId: TENANT_B }),
      ],
      match: toCandidate({ id: 2, tenantId: TENANT_B }),
    });
    expect(query.mock.calls).toEqual([
      [
        'SELECT "id", "tenant_id", "secret_hash", "purpose", "expires_at", "failed_attempts" FROM "app".login_temporary_passwords($1) ORDER BY "expires_at" DESC, "id" DESC LIMIT $2',
        [7, 3],
      ],
    ]);
  });

  it('bounds a lookup to three rows', () => {
    expect(TEMPORARY_PASSWORD_LOOKUP_LIMIT).toBe(3);
  });

  it('checks the bound number of times whatever the rows, so the time taken shows neither their count nor the match', async () => {
    query.mockResolvedValue({ rows: [toRow({ id: 1, isRight: true })] });

    const found = await findTemporaryPassword(lookup);

    expect(found.match).toEqual(toCandidate({ id: 1 }));
    expect(checkedHashes()).toEqual([RIGHT_HASH, undefined, undefined]);
  });

  it('does the work of a full lookup when the person has no live temporary password', async () => {
    await expect(findTemporaryPassword(lookup)).resolves.toEqual({
      candidates: [],
      match: undefined,
    });
    expect(vi.mocked(isLoginSecretValid).mock.calls).toEqual([
      [{ secret: PASSWORD, secretHash: undefined }],
      [{ secret: PASSWORD, secretHash: undefined }],
      [{ secret: PASSWORD, secretHash: undefined }],
    ]);
  });

  it('keeps one check of a lookup in the login queue at a time', async () => {
    query.mockResolvedValue({ rows: toRows({ count: 3, rightAt: 2 }) });

    const found = await findTemporaryPassword(lookup);

    expect(found.match).toEqual(toCandidate({ id: 3 }));
    expect(isLoginSecretValid).toHaveBeenCalledTimes(3);
    expect(inFlight.highest).toBe(1);
  });

  it('checks no row past the bound, even when more come back', async () => {
    query.mockResolvedValue({ rows: toRows({ count: 5, rightAt: 4 }) });

    await expect(findTemporaryPassword(lookup)).resolves.toEqual({
      candidates: [1, 2, 3].map((id) => toCandidate({ id })),
      match: undefined,
    });
    expect(checkedHashes()).toEqual([WRONG_HASH, WRONG_HASH, WRONG_HASH]);
  });

  it('answers for a person with more live rows than the login queue holds', async () => {
    query.mockResolvedValue({ rows: toRows({ count: 40, rightAt: 0 }) });

    const found = await findTemporaryPassword(lookup);

    expect(found.match).toEqual(toCandidate({ id: 1 }));
    expect(found.candidates).toHaveLength(3);
  });

  it('answers no match, with the rows to count the wrong try on, for a wrong password', async () => {
    query.mockResolvedValue({ rows: [toRow({ id: 1 })] });

    await expect(findTemporaryPassword(lookup)).resolves.toEqual({
      candidates: [toCandidate({ id: 1 })],
      match: undefined,
    });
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
