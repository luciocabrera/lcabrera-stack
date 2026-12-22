import { toSessionTarget } from '../sessions/to-session-target.util.ts';
import { toSafeName } from '../tenancy/to-safe-name.util.ts';
import {
  ALWAYS_IGNORED_COLUMNS,
  AUDIT_FUNCTION,
  AUDIT_LOG_TABLE,
} from './audit.constants.ts';
import { toColumnList } from './to-column-list.util.ts';

type ToAuditTriggerSqlArgs = {
  readonly ignore?: readonly string[];
  readonly key: readonly string[];
  readonly redact?: readonly string[];
  readonly schema: string;
  readonly table: string;
};

export const toAuditTriggerSql = ({
  ignore = [],
  key,
  redact = [],
  schema,
  table,
}: ToAuditTriggerSqlArgs) => {
  if (key.length === 0) {
    throw new RangeError('key must name at least one column.');
  }

  if (table === AUDIT_LOG_TABLE) {
    throw new RangeError(`${AUDIT_LOG_TABLE} takes no change-log trigger.`);
  }

  const target = toSessionTarget({ schema, table });
  const auditFunction = `${toSafeName(schema)}.${AUDIT_FUNCTION}`;
  const ignored = [...new Set([...ALWAYS_IGNORED_COLUMNS, ...ignore])];
  const args = [key, ignored, redact]
    .map((columns) => toColumnList(columns))
    .join(', ');

  return `CREATE TRIGGER ${AUDIT_FUNCTION}_stamp
  BEFORE INSERT OR UPDATE ON ${target}
  FOR EACH ROW EXECUTE FUNCTION ${auditFunction}();
CREATE TRIGGER ${AUDIT_FUNCTION}_log
  AFTER INSERT OR UPDATE OR DELETE ON ${target}
  FOR EACH ROW EXECUTE FUNCTION ${auditFunction}(${args});`;
};
