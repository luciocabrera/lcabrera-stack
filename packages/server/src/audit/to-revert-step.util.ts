import { isDeepStrictEqual } from 'node:util';

import type {
  AuditRevertRefusal,
  AuditRevertStep,
  AuditRowValues,
} from './audit.types.ts';
import type { LaterEntry } from './read-later-entries.util.ts';
import type { RevertedRow } from './to-reverted-rows.util.ts';

type PickArgs = {
  readonly columns: readonly string[];
  readonly values: AuditRowValues;
};

type RevertStepResult =
  | { readonly refusal: AuditRevertRefusal }
  | { readonly step: AuditRevertStep | undefined };

type ToRevertStepArgs = {
  readonly current: AuditRowValues | undefined;
  readonly later: readonly LaterEntry[];
  readonly row: RevertedRow;
};

const pick = ({ columns, values }: PickArgs) =>
  Object.fromEntries(columns.map((column) => [column, values[column]]));

type ToUpdateStepArgs = ToRevertStepArgs & { readonly current: AuditRowValues };

const toUpdateStep = ({
  current,
  later,
  row: { before, rowKey, table },
}: ToUpdateStepArgs): AuditRevertStep | undefined => {
  const columns = Object.keys(before).filter(
    (column) => !isDeepStrictEqual(before[column], current[column]),
  );

  return columns.length === 0
    ? undefined
    : {
        action: 'update',
        current: pick({ columns, values: current }),
        hasChangedSince: later.some(
          (entry) =>
            entry.action !== 'update' ||
            entry.columns.some((column) => columns.includes(column)),
        ),
        rowKey,
        table,
        target: pick({ columns, values: before }),
      };
};

export const toRevertStep = ({
  current,
  later,
  row,
}: ToRevertStepArgs): RevertStepResult => {
  const { before, didExist, doesExist, rowKey, table } = row;
  const hasChangedSince = later[0] !== undefined;

  if (!doesExist) {
    return current === undefined
      ? {
          step: {
            action: 'insert',
            hasChangedSince,
            rowKey,
            table,
            target: before,
          },
        }
      : { refusal: { reason: 'row-exists', rowKey, table } };
  }

  if (current === undefined) {
    return { refusal: { reason: 'row-missing', rowKey, table } };
  }

  return {
    step: didExist
      ? toUpdateStep({ current, later, row })
      : { action: 'delete', current, hasChangedSince, rowKey, table },
  };
};
