import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { LoginQueueFullError } from '../errors/login-queue-full.error.ts';
import { checkLoginSecret } from './check-login-secret.util.ts';

vi.mock('../crypto/is-login-secret-valid.util.ts', () => ({
  isLoginSecretValid: vi.fn(),
}));

const user = { id: 7, secretHash: 'stored' };

beforeEach(() => {
  vi.mocked(isLoginSecretValid).mockReset();
});

describe('checkLoginSecret', () => {
  it.each([
    {
      answer: { status: 'valid', user },
      isValid: true,
      secretHash: 'stored',
      user,
    },
    {
      answer: { status: 'refused' },
      isValid: false,
      secretHash: 'stored',
      user,
    },
    {
      answer: { status: 'refused' },
      isValid: true,
      secretHash: undefined,
      user: undefined,
    },
    {
      answer: { status: 'refused' },
      isValid: false,
      secretHash: undefined,
      user: undefined,
    },
  ])(
    'answers $answer.status for a check that answers $isValid on hash $secretHash',
    async ({ answer, isValid, secretHash, user: found }) => {
      vi.mocked(isLoginSecretValid).mockResolvedValue(isValid);

      await expect(
        checkLoginSecret({ secret: 'typed', user: found }),
      ).resolves.toEqual(answer);
      expect(isLoginSecretValid).toHaveBeenCalledWith({
        secret: 'typed',
        secretHash,
      });
    },
  );

  it('answers busy when the line of checks is full', async () => {
    vi.mocked(isLoginSecretValid).mockRejectedValue(new LoginQueueFullError());

    await expect(checkLoginSecret({ secret: 'typed', user })).resolves.toEqual({
      status: 'busy',
    });
  });

  it('rejects with any other failure of the check', async () => {
    vi.mocked(isLoginSecretValid).mockRejectedValue(new TypeError('broken'));

    await expect(checkLoginSecret({ secret: 'typed', user })).rejects.toThrow(
      TypeError,
    );
  });
});
