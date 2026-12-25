import * as stylex from '@stylexjs/stylex';
import { Link } from 'react-router';

import { AGENDA } from '#ui/components/Agenda/Agenda.constants';
import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';

import type { AgendaSlotControlProps } from './AgendaSlotControl.types';

export const AgendaSlotControl = ({
  cellKey,
  isTabStop,
  selection: { getSlotHref, onSelectSlot },
  slotCell: { name, slot },
}: AgendaSlotControlProps) => {
  const controlProps = {
    [AGENDA.targetAttribute]: cellKey,
    'aria-label': name,
    onClick: () => onSelectSlot?.(slot),
    tabIndex: isTabStop ? 0 : -1,
    ...stylex.props(agendaStyles.slot),
  };

  return getSlotHref === undefined ? (
    <button {...controlProps} type='button' />
  ) : (
    <Link {...controlProps} to={getSlotHref(slot)} />
  );
};
