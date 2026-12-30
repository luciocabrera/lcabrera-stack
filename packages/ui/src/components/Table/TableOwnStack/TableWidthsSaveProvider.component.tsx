import { useSaveTableWidths } from '#ui/contexts/GlobalSettingsContext/actions/useSaveTableWidths.hook';

import type { TableWidthsSaveProviderProps } from './TableOwnStack.types';

import { TableWidthsSaveContext } from '../contexts/TableConfig/TableWidthsSaveContext.context';

export const TableWidthsSaveProvider = ({
  children,
  tableKey,
}: TableWidthsSaveProviderProps) => {
  const saveTableWidths = useSaveTableWidths();

  return (
    <TableWidthsSaveContext
      value={(widths) => {
        saveTableWidths({ tableKey, widths });
      }}
    >
      {children}
    </TableWidthsSaveContext>
  );
};
