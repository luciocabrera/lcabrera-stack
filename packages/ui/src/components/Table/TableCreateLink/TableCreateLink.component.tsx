import { useLocation } from 'react-router';

import { PlusIcon } from '#ui/components/Icons';
import { NavLink } from '#ui/components/NavLink';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableCreateLinkProps } from './TableCreateLink.types';

import { toNestedLink } from '../utils/toNestedLink.util';

export const TableCreateLink = ({
  isBusy = false,
  isNested,
  title,
  to,
}: TableCreateLinkProps) => {
  const translations = useTranslations();
  const { search } = useLocation();

  return (
    <NavLink
      aria-label={translations.table.create(title)}
      icon={<PlusIcon size={16} />}
      isBusy={isBusy}
      isIconOnly
      size='mini'
      {...toNestedLink({ isNested, search, to })}
      tooltipContent={translations.table.create(title)}
    >
      {translations.table.create(title)}
    </NavLink>
  );
};
