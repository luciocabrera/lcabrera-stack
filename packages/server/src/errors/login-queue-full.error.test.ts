import { describe, expect, it } from 'vite-plus/test';

import { LoginQueueFullError } from './login-queue-full.error.ts';
import { PersistenceError } from './persistence.error.ts';

describe('LoginQueueFullError', () => {
  it('is recognised by class and name and says to try again', () => {
    const error = new LoginQueueFullError();

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(PersistenceError);
    expect(error.name).toBe('LoginQueueFullError');
    expect(error.message).toBe(
      'Too many login checks are waiting already. Try again later.',
    );
  });
});
