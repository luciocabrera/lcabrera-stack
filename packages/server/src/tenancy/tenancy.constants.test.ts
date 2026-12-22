import { describe, expect, it } from 'vite-plus/test';

import {
  CURRENT_TENANT_SQL,
  LOGIN_ATTEMPT_LIMIT,
  POSTGRES_VERSION_GUARD_SQL,
  TENANT_ID_COLUMN_SQL,
} from './tenancy.constants.ts';

describe('tenancy constants', () => {
  it('reads an empty tenant setting as no tenant', () => {
    expect(CURRENT_TENANT_SQL).toBe(
      "NULLIF(current_setting('app.tenant_id', true), '')::uuid",
    );
  });

  it('defaults the tenant column to the tenant of the transaction', () => {
    expect(TENANT_ID_COLUMN_SQL).toBe(
      "tenant_id uuid NOT NULL DEFAULT NULLIF(current_setting('app.tenant_id', true), '')::uuid",
    );
  });

  it('raises below Postgres 18, reading the version from pg_catalog', () => {
    expect(POSTGRES_VERSION_GUARD_SQL).toBe(`DO $$
BEGIN
  IF pg_catalog.current_setting('server_version_num')::integer < 180000 THEN
    RAISE EXCEPTION 'Postgres 18 or later is required, this server runs %',
      pg_catalog.current_setting('server_version');
  END IF;
END
$$;`);
  });

  it('allows five wrong tries', () => {
    expect(LOGIN_ATTEMPT_LIMIT).toBe(5);
  });
});
