import type { TableCellRenderer } from '#ui/components/Table/Table.types';

import { createTableCellParamsSchema } from '#ui/components/Table/cellRenderers/createTableCellParamsSchema.util';
import { readNodeText } from '#ui/components/Table/cellRenderers/readNodeText.util';
import { TableCellBadge } from '#ui/components/Table/TableCellBadge/TableCellBadge.component';
import { TableCellText } from '#ui/components/Table/TableCellText/TableCellText.component';

import type { TableCellDeltaParams } from './TableCellDelta.types';

import { parseTableCellDeltaParams } from './utils/parseTableCellDeltaParams.util';
import { resolveTableCellDelta } from './utils/resolveTableCellDelta.util';
import { toTableCellDeltaText } from './utils/toTableCellDeltaText.util';

export const TABLE_CELL_DELTA_RENDERER: TableCellRenderer<TableCellDeltaParams> =
  {
    kind: 'delta',
    params: createTableCellParamsSchema(parseTableCellDeltaParams),
    render: ({ formatted, locale, params, tone, value }) => {
      const delta = resolveTableCellDelta({
        locale,
        precision: params.precision,
        value,
      });

      if (delta === undefined) {
        return <TableCellText>{formatted}</TableCellText>;
      }

      return (
        <TableCellBadge tone={tone(params[delta.direction])}>
          {toTableCellDeltaText(delta)}
        </TableCellBadge>
      );
    },
    toText: ({ formatted, locale, params, value }) => {
      const delta = resolveTableCellDelta({
        locale,
        precision: params.precision,
        value,
      });

      return delta === undefined
        ? readNodeText(formatted)
        : toTableCellDeltaText(delta);
    },
  };
