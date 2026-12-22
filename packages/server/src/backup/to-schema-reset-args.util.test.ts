import { describe, expect, it } from 'vite-plus/test';

import { toSchemaResetArgs } from './to-schema-reset-args.util.ts';

describe('toSchemaResetArgs', () => {
  it('drops public and makes it again as a new database has it', () => {
    expect(toSchemaResetArgs('public')).toEqual([
      '--command=DROP SCHEMA IF EXISTS public CASCADE',
      '--command=CREATE SCHEMA public AUTHORIZATION pg_database_owner',
      '--command=GRANT USAGE ON SCHEMA public TO PUBLIC',
      "--command=COMMENT ON SCHEMA public IS 'standard public schema'",
    ]);
  });

  it('drops any other schema, which the dump makes again', () => {
    expect(toSchemaResetArgs('app_data')).toEqual([
      '--command=DROP SCHEMA IF EXISTS "app_data" CASCADE',
    ]);
  });

  it('refuses an unsafe schema name', () => {
    expect(() => toSchemaResetArgs('x"; DROP')).toThrow(
      new Error('Unsafe identifier: "x"; DROP"'),
    );
  });
});
