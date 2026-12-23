import { toSafeName } from '../tenancy/to-safe-name.util.ts';

export const toSchemaResetArgs = (schema: string) =>
  schema === 'public'
    ? [
        '--command=DROP SCHEMA IF EXISTS public CASCADE',
        '--command=CREATE SCHEMA public AUTHORIZATION pg_database_owner',
        '--command=GRANT USAGE ON SCHEMA public TO PUBLIC',
        "--command=COMMENT ON SCHEMA public IS 'standard public schema'",
      ]
    : [`--command=DROP SCHEMA IF EXISTS ${toSafeName(schema)} CASCADE`];
