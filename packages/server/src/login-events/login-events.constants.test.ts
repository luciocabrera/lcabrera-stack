import { describe, expect, it } from 'vite-plus/test';

import {
  LOGIN_EVENT_RETENTION_DAYS,
  LOGIN_OUTCOMES,
} from './login-events.constants.ts';

describe('login-event constants', () => {
  it('names every outcome a login log keeps and a 90-day default', () => {
    expect(LOGIN_OUTCOMES).toEqual([
      'success',
      'wrong_password',
      'unknown_email',
      'disabled',
      'rate_limited',
      'busy',
      'logout',
    ]);
    expect(LOGIN_EVENT_RETENTION_DAYS).toBe(90);
  });
});
