/**
 * The SQL fragments every tenant table shares. The setting reads back as '' on a pooled
 * connection that had a tenant in an earlier transaction, and ''::uuid throws, so NULLIF
 * turns it into NULL: a policy then matches no row and the column default fails NOT NULL.
 */
export const CURRENT_TENANT_SQL =
  "NULLIF(current_setting('app.tenant_id', true), '')::uuid";

export const TENANT_ID_COLUMN_SQL = `tenant_id uuid NOT NULL DEFAULT ${CURRENT_TENANT_SQL}`;

export const POSTGRES_VERSION_GUARD_SQL = `DO $$
BEGIN
  IF pg_catalog.current_setting('server_version_num')::integer < 180000 THEN
    RAISE EXCEPTION 'Postgres 18 or later is required, this server runs %',
      pg_catalog.current_setting('server_version');
  END IF;
END
$$;`;

export const LOGIN_ATTEMPT_LIMIT = 5;
