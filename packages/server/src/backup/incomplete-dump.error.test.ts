import { describe, expect, it } from 'vite-plus/test';

import { IncompleteDumpError } from './incomplete-dump.error.ts';

describe('IncompleteDumpError', () => {
  it('names the dump that is not whole', () => {
    const error = new IncompleteDumpError({ path: '/b/database.sql' });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('IncompleteDumpError');
    expect(error.path).toBe('/b/database.sql');
    expect(error.message).toBe(
      '/b/database.sql does not end with the pg_dump completion line, so it is not a whole dump.',
    );
  });
});
