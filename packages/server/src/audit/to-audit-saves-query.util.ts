/**
 * The statement `readAuditSaves` runs. `page` picks the saves by what is left of them after
 * the filters, so an entry the filters leave out decides neither the name of a save nor its
 * place. A save is told apart by its time as well as its transaction id, because a restored
 * database counts transactions anew.
 */

import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { CURRENT_TENANT_SQL } from '../tenancy/tenancy.constants.ts';
import {
  AUDIT_ENTRY_COLUMNS_SQL,
  AUDIT_FILTERS_SQL,
  toAuditHistorySql,
} from './audit-query-parts.util.ts';
import { AUDIT_LOG_TABLE } from './audit.constants.ts';

const ENTRY_ORDER_SQL = `array_position($12::text[], entry.table_name), entry.action = 'update', entry.id`;

const SAVE_FILTERS_SQL = `${AUDIT_FILTERS_SQL}
  AND (entry.action <> 'update' OR NOT $13::jsonb ? entry.table_name OR entry.changes ?| ARRAY(
    SELECT jsonb_array_elements_text($13::jsonb -> entry.table_name)
  ))`;

const RULE_SQL = `rule AS MATERIALIZED (
  SELECT * FROM ROWS FROM (
    jsonb_to_recordset($14::jsonb) AS (table_name text, action text, column_name text, is_set boolean, value jsonb, verb text)
  ) WITH ORDINALITY
    AS item(table_name, action, column_name, is_set, value, verb, place)
)`;

const VERB_SQL = `SELECT coalesce((
    SELECT rule.verb
    FROM rule
    CROSS JOIN LATERAL (
      SELECT CASE
        WHEN coalesce($15::jsonb -> entry.table_name, '[]') ? rule.column_name THEN NULL
        WHEN entry.action = 'insert' THEN entry.changes -> rule.column_name
        WHEN entry.action = 'update' THEN entry.changes -> rule.column_name -> 1
      END AS value
    ) AS written
    WHERE rule.table_name = entry.table_name
      AND (rule.action IS NULL OR rule.action = entry.action)
      AND (rule.column_name IS NULL OR entry.changes ? rule.column_name)
      AND (rule.value IS NULL OR rule.value = written.value)
      AND (rule.is_set IS NULL OR rule.is_set = (jsonb_typeof(written.value) <> 'null'))
    ORDER BY rule.place
    LIMIT 1
  ), entry.action) AS verb`;

const toWholeSql = (log: string) => `, whole AS MATERIALIZED (
  SELECT page.*, total.*
  FROM page
  CROSS JOIN LATERAL (
    SELECT count(*)::integer AS total_size, array_agg(DISTINCT item.table_name) AS total_tables
    FROM ${log} AS item
    WHERE item.tenant_id = ${CURRENT_TENANT_SQL}
      AND item.at = page.at AND item.transaction_id = page.transaction_id
  ) AS total
)`;

type ToAuditSavesQueryArgs = {
  readonly hasTargets: boolean;
  readonly hasTotals: boolean;
  readonly isOldestFirst: boolean;
  readonly schema: string;
};

export const toAuditSavesQuery = ({
  hasTargets,
  hasTotals,
  isOldestFirst,
  schema,
}: ToAuditSavesQueryArgs) => {
  const log = toSessionTarget({ schema, table: AUDIT_LOG_TABLE });
  const source = hasTargets ? 'history' : log;
  const [direction, isAfter] = isOldestFirst ? ['ASC', '>'] : ['DESC', '<'];
  const totals = hasTotals ? 'save.total_size, save.total_tables, ' : '';
  const history = hasTargets
    ? `${toAuditHistorySql({ firstParameter: 18, log })}, `
    : '';

  return `WITH ${history}${RULE_SQL}, page AS MATERIALIZED (
  SELECT entry.at, entry.transaction_id,
    (array_agg(said.verb ORDER BY ${ENTRY_ORDER_SQL}))[1] AS verb
  FROM ${source} AS entry
  CROSS JOIN LATERAL (${VERB_SQL}) AS said
  WHERE ${SAVE_FILTERS_SQL}
  AND ($9::timestamptz IS NULL OR (entry.at, entry.transaction_id) ${isAfter} ($9, $10::text::xid8))
  GROUP BY entry.at, entry.transaction_id
  HAVING $16::text IS NULL OR (array_agg(said.verb ORDER BY ${ENTRY_ORDER_SQL}))[1] = $16
  ORDER BY entry.at ${direction}, entry.transaction_id ${direction}
  LIMIT $11::bigint
)${hasTotals ? toWholeSql(log) : ''}, seen AS (
  SELECT entry.*, save.verb, ${totals}
    row_number() OVER (entries ORDER BY ${ENTRY_ORDER_SQL}) AS place,
    (count(*) OVER entries)::integer AS seen_size
  FROM ${hasTotals ? 'whole' : 'page'} AS save
  JOIN ${source} AS entry ON entry.at = save.at AND entry.transaction_id = save.transaction_id
  WHERE ${SAVE_FILTERS_SQL}
  WINDOW entries AS (PARTITION BY entry.at, entry.transaction_id)
)
SELECT ${AUDIT_ENTRY_COLUMNS_SQL},
  entry.verb, entry.seen_size${hasTotals ? ', entry.total_size, entry.total_tables' : ''}
FROM seen AS entry
WHERE $17::bigint IS NULL OR entry.place <= $17
ORDER BY entry.at ${direction}, entry.transaction_id ${direction}, entry.place`;
};
