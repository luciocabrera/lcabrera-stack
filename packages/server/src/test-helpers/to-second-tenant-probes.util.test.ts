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

const toTableProbes = (table: string) => {
  const target = `"app"."${table}"`;
  const fromFirst = { role: 'app_user', tenantId: FIRST, values: [SECOND] };

  return [
    {
      action: `${target}: the read of its row-level security`,
      expect: 'none',
      failure: `${target}: row-level security is not both enabled and forced, so the table's owner reads every tenant`,
      role: 'none',
      text: 'SELECT 1 FROM pg_catalog.pg_class WHERE oid = $1::regclass AND NOT (relrowsecurity AND relforcerowsecurity)',
      values: [target],
    },
    {
      action: `${target}: a read of the second tenant's own rows`,
      expect: 'some',
      failure: `${target}: the seed wrote no row of the second tenant, so no read can show it hidden`,
      role: 'app_user',
      tenantId: SECOND,
      text: `SELECT 1 FROM ${target} WHERE tenant_id = $1`,
      values: [SECOND],
    },
    {
      ...fromFirst,
      action: `${target}: a read of the second tenant's rows from the first`,
      expect: 'none',
      failure: `${target}: a read from the first tenant found rows of the second`,
      text: `SELECT 1 FROM ${target} WHERE tenant_id = $1`,
    },
    {
      ...fromFirst,
      action: `${target}: an update of the second tenant's rows from the first`,
      expect: 'none',
      failure: `${target}: an update from the first tenant changed rows of the second`,
      text: `UPDATE ${target} SET tenant_id = tenant_id WHERE tenant_id = $1`,
    },
    {
      ...fromFirst,
      action: `${target}: a delete of the second tenant's rows from the first`,
      expect: 'none',
      failure: `${target}: a delete from the first tenant removed rows of the second`,
      text: `DELETE FROM ${target} WHERE tenant_id = $1`,
    },
    {
      ...fromFirst,
      action: `${target}: an insert naming the second tenant from the first`,
      expect: 'refusal',
      failure: `${target}: an insert naming the second tenant from the first was not refused`,
      text: `INSERT INTO ${target} (tenant_id) VALUES ($1)`,
    },
  ];
};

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
  it('checks each table, then the two login functions with no tenant', () => {
    expect(probes).toEqual([
      ...toTableProbes('notes'),
      ...toTableProbes('tasks'),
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
