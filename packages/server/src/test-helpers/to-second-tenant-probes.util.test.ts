import { describe, expect, it } from 'vite-plus/test';

import { toSecondTenantProbes } from './to-second-tenant-probes.util.ts';

const FIRST = '0198c0de-0000-7000-8000-00000000000a';
const SECOND = '0198c0de-0000-7000-8000-00000000000b';
const PERSON = '0198c0de-0000-7000-8000-000000000001';

const probes = toSecondTenantProbes({
  appRole: 'app_user',
  first: FIRST,
  schema: 'app',
  second: SECOND,
  tables: ['notes', 'tasks'],
  userId: PERSON,
});

const toLoginProbe = (name: string) => ({
  action: `"app".${name}: a call with the first tenant's person`,
  expect: 'none',
  failure: `"app".${name}: a call with the first tenant's person answered rows of the second tenant`,
  role: 'app_user',
  tenantId: '',
  text: `SELECT 1 FROM "app".${name}($1) AS answered WHERE answered.tenant_id = $2`,
  values: [PERSON, SECOND],
});

describe('toSecondTenantProbes', () => {
  it.each([
    { index: 0, table: 'notes' },
    { index: 1, table: 'tasks' },
  ])(
    'checks $table from the catalog, as the second tenant, then from the first',
    ({ index, table }) => {
      const target = `"app"."${table}"`;
      const checks = probes.slice(index * 6, index * 6 + 6);

      expect(
        checks.map((probe) => [
          probe.expect,
          probe.role,
          probe.tenantId,
          probe.values,
        ]),
      ).toEqual([
        ['none', 'none', undefined, [target]],
        ['some', 'app_user', SECOND, [SECOND]],
        ['none', 'app_user', FIRST, [SECOND]],
        ['none', 'app_user', FIRST, [SECOND]],
        ['none', 'app_user', FIRST, [SECOND]],
        ['refusal', 'app_user', FIRST, [SECOND]],
      ]);
      expect(checks.map((probe) => probe.text)).toEqual([
        'SELECT 1 FROM pg_catalog.pg_class WHERE oid = $1::regclass AND NOT (relrowsecurity AND relforcerowsecurity)',
        `SELECT 1 FROM ${target} WHERE tenant_id = $1`,
        `SELECT 1 FROM ${target} WHERE tenant_id = $1`,
        `UPDATE ${target} SET tenant_id = tenant_id WHERE tenant_id = $1`,
        `DELETE FROM ${target} WHERE tenant_id = $1`,
        `INSERT INTO ${target} (tenant_id) VALUES ($1)`,
      ]);
      expect(
        checks.map((probe) => `${probe.action} / ${probe.failure}`),
      ).toEqual([
        `${target}: the read of its row-level security / ${target}: row-level security is not both enabled and forced, so the table's owner reads every tenant`,
        `${target}: a read of the second tenant's own rows / ${target}: the seed wrote no row of the second tenant, so no read can show it hidden`,
        `${target}: a read of the second tenant's rows from the first / ${target}: a read from the first tenant found rows of the second`,
        `${target}: an update of the second tenant's rows from the first / ${target}: an update from the first tenant changed rows of the second`,
        `${target}: a delete of the second tenant's rows from the first / ${target}: a delete from the first tenant removed rows of the second`,
        `${target}: an insert naming the second tenant from the first / ${target}: an insert naming the second tenant from the first was not refused`,
      ]);
    },
  );

  it("ends with the two login functions, called with the first tenant's person and no tenant", () => {
    expect(probes).toHaveLength(14);
    expect(probes.slice(12)).toEqual([
      toLoginProbe('login_memberships'),
      toLoginProbe('login_temporary_passwords'),
    ]);
  });

  it.each([
    { schema: 'app; DROP', tables: ['notes'] },
    { schema: 'app', tables: ['notes"'] },
  ])(
    'refuses the unsafe names $schema and $tables before it builds any SQL',
    ({ schema, tables }) => {
      expect(() =>
        toSecondTenantProbes({
          appRole: 'app_user',
          first: FIRST,
          schema,
          second: SECOND,
          tables,
          userId: PERSON,
        }),
      ).toThrow('Unsafe identifier');
    },
  );
});
