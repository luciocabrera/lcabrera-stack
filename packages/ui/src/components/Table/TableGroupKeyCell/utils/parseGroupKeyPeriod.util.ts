import type { TableGroupPeriod } from '#ui/components/Table/Table.types';

type ParseGroupKeyPeriodArgs = {
  readonly key: string;
  readonly period: TableGroupPeriod;
};

const KEY_PATTERNS: Readonly<Record<TableGroupPeriod, RegExp>> = {
  day: /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/u,
  month: /^(?<year>\d{4})-(?<month>\d{2})$/u,
  quarter: /^(?<year>\d{4})-Q(?<quarter>[1-4])$/u,
  year: /^(?<year>\d{4})$/u,
};

const MONTHS_PER_QUARTER = 3;

export const parseGroupKeyPeriod = ({
  key,
  period,
}: ParseGroupKeyPeriodArgs) => {
  const parts = KEY_PATTERNS[period].exec(key)?.groups;

  if (parts === undefined) return;

  const monthIndex =
    parts.quarter === undefined
      ? Number(parts.month ?? 1) - 1
      : (Number(parts.quarter) - 1) * MONTHS_PER_QUARTER;
  const date = new Date(0);

  date.setUTCFullYear(Number(parts.year), monthIndex, Number(parts.day ?? 1));

  return date.getUTCMonth() === monthIndex ? date : undefined;
};
