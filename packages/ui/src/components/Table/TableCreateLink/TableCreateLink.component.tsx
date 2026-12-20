import { PlusIcon } from '#ui/components/Icons';
import { NavLink } from '#ui/components/NavLink';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableCreateLinkProps } from './TableCreateLink.types';

export const TableCreateLink = ({
  isBusy = false,
  title,
  to,
}: TableCreateLinkProps) => {
  const translations = useTranslations();

  return (
    <NavLink
      aria-label={translations.table.create(title)}
      icon={<PlusIcon size={16} />}
      isBusy={isBusy}
      isIconOnly
      size='mini'
      to={to}
      tooltipContent={translations.table.create(title)}
    >
      {translations.table.create(title)}
    </NavLink>
  );
};
