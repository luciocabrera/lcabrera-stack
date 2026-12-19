import { PlusIcon } from '#ui/components/Icons';
import { NavLink } from '#ui/components/NavLink';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { TableCreateLinkProps } from './TableCreateLink.types';

export const TableCreateLink = ({
  isBusy = false,
  title,
  to,
}: TableCreateLinkProps) => {
  const labels = useLabels();

  return (
    <NavLink
      aria-label={labels.table.create(title)}
      icon={<PlusIcon size={16} />}
      isBusy={isBusy}
      isIconOnly
      size='mini'
      to={to}
      tooltipContent={labels.table.create(title)}
    >
      {labels.table.create(title)}
    </NavLink>
  );
};
