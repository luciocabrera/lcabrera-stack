import { describe, expect, it } from 'vite-plus/test';

import { toRestoreArgs } from './to-restore-args.util.ts';

describe('toRestoreArgs', () => {
  it('empties the schemas and reads the dump in one transaction that stops on an error', () => {
    expect(toRestoreArgs(['public', 'app'])).toEqual([
      '--no-password',
      '--no-psqlrc',
      '--quiet',
      '--single-transaction',
      '--set=ON_ERROR_STOP=1',
      '--command=DROP SCHEMA IF EXISTS public CASCADE',
      '--command=CREATE SCHEMA public AUTHORIZATION pg_database_owner',
      '--command=GRANT USAGE ON SCHEMA public TO PUBLIC',
      "--command=COMMENT ON SCHEMA public IS 'standard public schema'",
      '--command=DROP SCHEMA IF EXISTS "app" CASCADE',
      '--file=-',
    ]);
  });
});
