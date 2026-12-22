import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import { AUDIT_FUNCTION, AUDIT_LOG_TABLE } from './audit.constants.ts';

type ToAuditFunctionSqlArgs = {
  readonly schema: string;
};

export const toAuditFunctionSql = ({ schema }: ToAuditFunctionSqlArgs) => {
  const schemaName = toSafeName(schema);
  const target = `${schemaName}.${AUDIT_FUNCTION}`;

  return `CREATE OR REPLACE FUNCTION ${target}()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, ${schemaName}, pg_temp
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

  INSERT INTO ${schemaName}.${AUDIT_LOG_TABLE} (tenant_id, table_name, row_key, action, changes, actor_id, actor_kind)
  VALUES (
    coalesce((row_data ->> 'tenant_id')::uuid, ${CURRENT_TENANT_SQL}),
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
REVOKE ALL ON FUNCTION ${target}() FROM PUBLIC;`;
};
