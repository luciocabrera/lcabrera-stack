import type { ReactNode } from 'react';

import type {
  TableColumnFormat,
  TableGroupPeriod,
  TableGroupRowSummary,
} from '#ui/components/Table/Table.types';
import type { TableGroupDisclosureState } from '#ui/components/Table/TableGroupDisclosure';

export type TableGroupKeyCellProps = {
  readonly columnKey: string;
  readonly disclosure: TableGroupDisclosureState | undefined;
  readonly drawing?: TableGroupKeyDrawing;
  readonly groupingKeys: readonly string[];
  /** Never true for the row's own innermost level. */
  readonly isCarried: boolean;
  readonly period?: TableGroupKeyPeriod;
  readonly summary: TableGroupRowSummary;
};

export type TableGroupKeyDrawing = {
  readonly content: ReactNode;
  readonly optionLabel: string | undefined;
  readonly text: string | undefined;
};

export type TableGroupKeyPeriod = {
  readonly format: TableColumnFormat['date'];
  readonly locale: string;
  readonly period: TableGroupPeriod;
};
