import type { LoginUser } from './sessions.types.ts';

import { isLoginSecretValid } from '../crypto/is-login-secret-valid.util.ts';
import { LoginQueueFullError } from '../errors/login-queue-full.error.ts';

type CheckLoginSecretArgs<TUser extends LoginUser> = {
  readonly secret: string;
  readonly user: TUser | undefined;
};

export const checkLoginSecret = async <TUser extends LoginUser>({
  secret,
  user,
}: CheckLoginSecretArgs<TUser>) => {
  try {
    const isValid = await isLoginSecretValid({
      secret,
      secretHash: user?.secretHash,
    });

    return isValid && user !== undefined
      ? ({ status: 'valid', user } as const)
      : ({ status: 'refused' } as const);
  } catch (error) {
    if (error instanceof LoginQueueFullError) {
      return { status: 'busy' } as const;
    }
    throw error;
  }
};
