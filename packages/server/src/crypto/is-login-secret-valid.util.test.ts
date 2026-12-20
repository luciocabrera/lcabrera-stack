import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { LoginQueueFullError } from '../errors/login-queue-full.error.ts';
import { hashSecret } from './hash-secret.util.ts';
import { isLoginSecretValid } from './is-login-secret-valid.util.ts';

const PLACEHOLDER_SECRET_HASH = `${'00'.repeat(16)}:${'00'.repeat(64)}`;

const ROW_WITHOUT_HASH = JSON.parse('{ "secretHash": null }') as {
  readonly secretHash: null;
};

type DeriveArgs = [
  secret: string,
  salt: Buffer,
  length: number,
  done: (error: Error | undefined, key: Buffer) => void,
];

const { scryptSpy, scryptSyncSpy } = vi.hoisted(() => ({
  scryptSpy: vi.fn<(...args: never) => void>(),
  scryptSyncSpy: vi.fn<(...args: never) => Buffer>(),
}));

vi.mock('node:crypto', async (importOriginal) => {
  const original = await importOriginal<typeof import('node:crypto')>();
  scryptSpy.mockImplementation(original.scrypt as never);
  scryptSyncSpy.mockImplementation(original.scryptSync as never);
  return { ...original, scrypt: scryptSpy, scryptSync: scryptSyncSpy };
});

const settle = () =>
  new Promise((resolve) => {
    setImmediate(resolve);
  });

const failNextRun = (error: Error) => {
  scryptSpy.mockImplementationOnce(((...args: DeriveArgs) => {
    args[3](error, Buffer.alloc(0));
  }) as never);
};

const answerNextRunWith = (key: Buffer) => {
  scryptSpy.mockImplementationOnce(((...args: DeriveArgs) => {
    args[3](undefined, key);
  }) as never);
};

describe('isLoginSecretValid', () => {
  const secret = 'the-real-secret';
  const secretHash = hashSecret({ secret });

  beforeEach(() => {
    scryptSpy.mockClear();
    scryptSyncSpy.mockClear();
  });

  it('accepts the secret behind a hash made by hashSecret', async () => {
    await expect(isLoginSecretValid({ secret, secretHash })).resolves.toBe(
      true,
    );
  });

  it.each([
    { case: 'a wrong secret', presented: 'wrong', stored: secretHash },
    { case: 'an unknown user', presented: secret, stored: undefined },
    {
      case: 'an account without a hash',
      presented: secret,
      stored: ROW_WITHOUT_HASH.secretHash,
    },
    { case: 'an empty hash', presented: secret, stored: '' },
    { case: 'a malformed hash', presented: secret, stored: 'not-a-hash' },
    { case: 'a hash of other text', presented: secret, stored: 'zz:zz' },
  ])(
    'refuses $case with exactly one scrypt run',
    async ({ presented, stored }) => {
      await expect(
        isLoginSecretValid({ secret: presented, secretHash: stored }),
      ).resolves.toBe(false);
      expect(scryptSpy).toHaveBeenCalledOnce();
      expect(scryptSpy).toHaveBeenCalledWith(
        presented,
        expect.objectContaining({ length: 16 }),
        64,
        expect.any(Function),
      );
      expect(scryptSyncSpy).not.toHaveBeenCalled();
    },
  );

  it('refuses an unknown user even when the derived key equals the placeholder', async () => {
    answerNextRunWith(Buffer.alloc(64));

    await expect(
      isLoginSecretValid({ secret, secretHash: undefined }),
    ).resolves.toBe(false);

    answerNextRunWith(Buffer.alloc(64));

    await expect(
      isLoginSecretValid({ secret, secretHash: PLACEHOLDER_SECRET_HASH }),
    ).resolves.toBe(true);
  });

  it('refuses known and unknown users alike, before any scrypt run, once the line is full', async () => {
    const finishers: (() => void)[] = [];
    const hold = ((...args: DeriveArgs) => {
      finishers.push(() => {
        args[3](undefined, Buffer.alloc(64));
      });
    }) as never;
    for (let held = 0; held < 34; held += 1) {
      scryptSpy.mockImplementationOnce(hold);
    }
    const accepted = Array.from({ length: 34 }, () =>
      isLoginSecretValid({ secret, secretHash }),
    );
    await settle();

    expect(scryptSpy).toHaveBeenCalledTimes(2);

    await expect(isLoginSecretValid({ secret, secretHash })).rejects.toThrow(
      LoginQueueFullError,
    );
    await expect(
      isLoginSecretValid({ secret, secretHash: undefined }),
    ).rejects.toThrow(LoginQueueFullError);
    expect(scryptSpy).toHaveBeenCalledTimes(2);

    while (finishers.length > 0) {
      finishers.shift()?.();
      await settle();
    }

    await expect(Promise.all(accepted)).resolves.toHaveLength(34);
    expect(scryptSpy).toHaveBeenCalledTimes(34);
  });

  it('keeps its place free after more failed runs than it has places', async () => {
    for (let failed = 0; failed < 3; failed += 1) {
      failNextRun(new Error('scrypt failed'));

      await expect(isLoginSecretValid({ secret, secretHash })).rejects.toThrow(
        'scrypt failed',
      );
    }

    await expect(isLoginSecretValid({ secret, secretHash })).resolves.toBe(
      true,
    );
  });
});
