import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';

export const resolveCellRowSpan = (place: TableCellPlace | undefined) =>
  place?.kind !== 'spanning' || place.rowSpan === 1 ? undefined : place.rowSpan;
