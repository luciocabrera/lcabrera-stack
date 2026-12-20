import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useGetIsLoadingOptions } from '../../contexts/data/selectors';
import {
  useGetHasCheckboxes,
  useGetLabelId,
  useGetListboxId,
} from '../../contexts/list/selectors';

export const useListboxProps = () => {
  const translations = useTranslations();
  const hasCheckboxes = useGetHasCheckboxes();
  const isLoadingOptions = useGetIsLoadingOptions();
  const labelId = useGetLabelId();
  const listboxId = useGetListboxId();

  return {
    'aria-busy': isLoadingOptions,
    'aria-label':
      labelId === undefined ? translations.select.listLabel : undefined,
    'aria-labelledby': labelId,
    'aria-multiselectable': hasCheckboxes,
    id: listboxId,
    role: 'listbox',
  } as const;
};
