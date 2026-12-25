import { agendaStyles } from '#ui/components/Agenda/Agenda.stylex';
import { Button } from '#ui/components/Button';
import { NavLink } from '#ui/components/NavLink';

import type { AgendaToolbarControlProps } from './AgendaToolbarControl.types';

export const AgendaToolbarControl = ({
  date,
  getDateHref,
  label,
  onNavigate,
}: AgendaToolbarControlProps) => {
  const handleClick = () => onNavigate?.(date);

  return getDateHref === undefined ? (
    <Button
      customStylex={agendaStyles.toolbarControl}
      onClick={handleClick}
      size='sm'
      variant='outline'
    >
      {label}
    </Button>
  ) : (
    <NavLink
      customStylex={agendaStyles.toolbarControl}
      isActive={false}
      onClick={handleClick}
      size='sm'
      to={getDateHref(date)}
      variant='outline'
    >
      {label}
    </NavLink>
  );
};
