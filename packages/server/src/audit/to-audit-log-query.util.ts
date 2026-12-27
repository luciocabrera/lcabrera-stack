import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import {
  AUDIT_ENTRY_COLUMNS_SQL,
  AUDIT_FILTERS_SQL,
  toAuditHistorySql,
} from './audit-query-parts.util.ts';
import { AUDIT_LOG_TABLE } from './audit.constants.ts';

type ToAuditLogQueryArgs = {
  readonly hasTargets: boolean;
  readonly schema: string;
};

export const toAuditLogQuery = ({
  hasTargets,
  schema,
}: ToAuditLogQueryArgs) => {
  const log = toSessionTarget({ schema, table: AUDIT_LOG_TABLE });
  const history = hasTargets
    ? `WITH ${toAuditHistorySql({ firstParameter: 13, log })}\n`
    : '';

  return `${history}SELECT ${AUDIT_ENTRY_COLUMNS_SQL}
FROM ${hasTargets ? 'history' : log} AS entry
WHERE ${AUDIT_FILTERS_SQL}
  AND ($9::timestamptz IS NULL OR (entry.at, entry.transaction_id, entry.id) < ($9, $10::text::xid8, $11::uuid))
ORDER BY entry.at DESC, entry.transaction_id DESC, entry.id DESC
LIMIT $12::bigint`;
};
