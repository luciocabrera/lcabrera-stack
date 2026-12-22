import { describe, expect, it } from 'vite-plus/test';
import { z } from 'zod';

import { toCliErrorMessage } from './to-cli-error-message.util.ts';

describe('toCliErrorMessage', () => {
  it('names the configuration and what in it is wrong', () => {
    const { error } = z.strictObject({ directory: z.string() }).safeParse({});

    expect(
      toCliErrorMessage({ configPath: '/app/backup.config.json', error }),
    ).toBe(
      `/app/backup.config.json is not a valid backup configuration:\n${z.prettifyError(error as z.ZodError)}`,
    );
  });

  it('names the configuration that is not JSON', () => {
    expect(
      toCliErrorMessage({
        configPath: '/app/backup.config.json',
        error: new SyntaxError('Unexpected end of JSON input'),
      }),
    ).toBe(
      '/app/backup.config.json is not valid JSON: Unexpected end of JSON input',
    );
  });

  it('answers any other error by its message, and anything else as text', () => {
    expect(
      toCliErrorMessage({
        configPath: '/c',
        error: new Error('pg_dump failed'),
      }),
    ).toBe('pg_dump failed');
    expect(toCliErrorMessage({ configPath: '/c', error: 'stopped' })).toBe(
      'stopped',
    );
  });
});
