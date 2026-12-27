import type { AuditTarget } from './audit.types.ts';

const toTargetRow = ({ parent, rowKey, table }: AuditTarget) => {
  if (parent !== undefined && rowKey !== undefined) {
    throw new RangeError('A target takes parent or rowKey, not both.');
  }

  return {
    parent_column: parent?.column,
    parent_value: parent?.value,
    row_key: rowKey,
    table_name: table,
  };
};

export const toAuditTargetRows = (targets: readonly AuditTarget[]) =>
  JSON.stringify(targets.map((target) => toTargetRow(target)));
