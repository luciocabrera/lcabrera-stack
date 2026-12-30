import type { TableChoicesFooterProps } from './TableChoicesFooter.types';

import { useSaveTableChoices } from '../TableDrawerContext/actions';
import { TableSettingsDrawerFooter } from '../TableSettingsDrawerFooter/TableSettingsDrawerFooter.component';

export const TableChoicesFooter = ({ isBusy }: TableChoicesFooterProps) => {
  const saveTableChoices = useSaveTableChoices();

  return (
    <TableSettingsDrawerFooter isBusy={isBusy} onAccept={saveTableChoices} />
  );
};
