import { describe, expect, it } from 'vite-plus/test';

import { toAuditFunctionSql } from './to-audit-function-sql.util.ts';

describe('toAuditFunctionSql', () => {
  it('stamps before a write and logs after it, as its owner with a fixed search path', () => {
    expect(toAuditFunctionSql({ schema: 'app' }))
      .toBe(`CREATE OR REPLACE FUNCTION "app".audit_row()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, "app", pg_temp
AS $$
DECLARE
  actor_text text := NULLIF(current_setting('app.actor_id', true), '');
  actor uuid := CASE WHEN pg_input_is_valid(actor_text, 'uuid') THEN actor_text::uuid END;
  new_row jsonb := to_jsonb(NEW);
  old_row jsonb := to_jsonb(OLD);
  row_data jsonb := coalesce(new_row, old_row);
  redacted text[];
  change_set jsonb;
BEGIN
  IF TG_WHEN = 'BEFORE' THEN
    RETURN jsonb_populate_record(NEW, jsonb_build_object(
      'created_at', CASE WHEN TG_OP = 'INSERT' THEN to_jsonb(now()) ELSE old_row -> 'created_at' END,
      'created_by', CASE WHEN TG_OP = 'INSERT' THEN to_jsonb(actor) ELSE old_row -> 'created_by' END,
      'updated_at', now(),
      'updated_by', actor
    ));
  END IF;

  redacted := TG_ARGV[2]::text[];

  IF TG_OP = 'UPDATE' THEN
    SELECT jsonb_object_agg(
      item.key,
      CASE WHEN item.key = ANY (redacted) THEN 'null'::jsonb ELSE jsonb_build_array(old_row -> item.key, item.value) END
    )
    INTO change_set
    FROM jsonb_each(new_row - TG_ARGV[1]::text[]) AS item
    WHERE item.value IS DISTINCT FROM old_row -> item.key;

    IF change_set IS NULL THEN
      RETURN NULL;
    END IF;
  ELSE
    change_set := row_data || coalesce(
      (SELECT jsonb_object_agg(column_name, 'null'::jsonb)
       FROM unnest(redacted) AS column_name
       WHERE row_data ? column_name),
      '{}'::jsonb
    );
  END IF;

  INSERT INTO "app".audit_log (tenant_id, table_name, row_key, action, changes, actor_id, actor_kind)
  VALUES (
    coalesce((row_data ->> 'tenant_id')::uuid, NULLIF(current_setting('app.tenant_id', true), '')::uuid),
    TG_TABLE_NAME,
    (SELECT jsonb_object_agg(column_name, row_data -> column_name)
     FROM unnest(TG_ARGV[0]::text[]) AS column_name),
    lower(TG_OP),
    change_set,
    actor,
    CASE WHEN actor_text IS NULL THEN 'system'
      ELSE coalesce(NULLIF(current_setting('app.actor_kind', true), ''), 'system') END
  );

  RETURN NULL;
END
$$;
REVOKE ALL ON FUNCTION "app".audit_row() FROM PUBLIC;`);
  });

  it.each(['app"; --', 'App'])('refuses the schema %s', (schema) => {
    expect(() => toAuditFunctionSql({ schema })).toThrow('Unsafe identifier');
  });
});
