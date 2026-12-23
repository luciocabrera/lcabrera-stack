import { describe, expect, it } from 'vite-plus/test';

import { ProcessFailedError } from './process-failed.error.ts';

describe('ProcessFailedError', () => {
  it('names the command and its exit code', () => {
    const error = new ProcessFailedError({
      command: 'pg_dump',
      exitCode: 1,
      signal: null,
    });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ProcessFailedError');
    expect(error.command).toBe('pg_dump');
    expect(error.exitCode).toBe(1);
    expect(error.message).toBe('pg_dump exited with code 1.');
  });

  it('names the signal that stopped it', () => {
    const error = new ProcessFailedError({
      command: 'psql',
      exitCode: null,
      signal: 'SIGTERM',
    });

    expect(error.exitCode).toBeNull();
    expect(error.message).toBe('psql was stopped by SIGTERM.');
  });
});
