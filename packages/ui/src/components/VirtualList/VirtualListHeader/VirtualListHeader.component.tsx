import type { ChangeEvent } from 'react';

import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { MenuCloseIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useClearSearch, useSetSearchTerm } from '../contexts/list/actions';
import {
  useGetIsTopAttached,
  useGetSearchInputName,
  useGetSearchTerm,
} from '../contexts/list/selectors';
import { styles } from './VirtualListHeader.stylex';

export const VirtualListHeader = () => {
  const translations = useTranslations();
  const isTopAttached = useGetIsTopAttached();
  const name = useGetSearchInputName();
  const searchTerm = useGetSearchTerm();
  const clearSearch = useClearSearch();
  const setSearchTerm = useSetSearchTerm();

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  return (
    <div {...stylex.props(styles.searchInputWrapper)}>
      <input
        autoComplete='off'
        data-1p-ignore='true'
        data-bwignore='true'
        data-form-type='other'
        data-lpignore='true'
        data-np-checked='1'
        data-np-ignore='1'
        name={name}
        onChange={handleSearchChange}
        placeholder={translations.select.searchPlaceholder}
        type='text'
        value={searchTerm}
        {...stylex.props(
          styles.searchInput,
          styles.searchInputGrouped,
          isTopAttached ? styles.searchInputTopAttached : undefined,
          searchTerm ? styles.searchInputWithClear : undefined,
        )}
      />
      {searchTerm && (
        <Button
          aria-label={translations.select.clearSearch}
          customStylex={styles.clearButton}
          icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
          onClick={clearSearch}
          size='embedded'
          variant='ghost'
        />
      )}
    </div>
  );
};
