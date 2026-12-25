import { describe, expect, it } from 'vite-plus/test';

import { toNoTenantProbes } from './to-no-tenant-probes.util.ts';

describe('toNoTenantProbes', () => {
  it('reads and inserts into each table as the app role, leaving the tenant as the connection has it', () => {
    expect(
      toNoTenantProbes({
        appRole: 'app_user',
        schema: 'app',
        tables: ['notes', 'tasks'],
      }),
    ).toEqual(
      ['notes', 'tasks'].flatMap((table) => [
        {
          action: `"app"."${table}": a read with no tenant, on a connection that had one,`,
          expect: 'none',
          failure: `"app"."${table}": a read with no tenant, on a connection that had one, found rows`,
          role: 'app_user',
          text: `SELECT 1 FROM "app"."${table}"`,
          values: [],
        },
        {
          action: `"app"."${table}": an insert with no tenant, on a connection that had one,`,
          expect: 'refusal',
          failure: `"app"."${table}": an insert with no tenant, on a connection that had one, was not refused`,
          role: 'app_user',
          text: `INSERT INTO "app"."${table}" DEFAULT VALUES`,
          values: [],
        },
      ]),
    );
  });

  it('refuses an unsafe table name before it builds any SQL', () => {
    expect(() =>
      toNoTenantProbes({
        appRole: 'app_user',
        schema: 'app',
        tables: ['notes; DROP TABLE x'],
      }),
    ).toThrow('Unsafe identifier');
  });
});
