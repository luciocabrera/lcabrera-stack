import type { ChangeEvent, KeyboardEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId, useRef } from 'react';

import { Button } from '#ui/components/Button';
import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { MenuCloseIcon } from '#ui/components/Icons';
import { Text } from '#ui/components/Text';
import { TextInput } from '#ui/components/TextInput';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableQuickSearchProps } from './TableQuickSearch.types';

import { useGetTableLocale } from '../../contexts/TableConfig/meta/selectors';
import {
  useGetTableHasPlaceholderRows,
  useGetTableIsLoading,
  useGetTableTotalRows,
} from '../../contexts/TableData/data/selectors';
import { getFilterSummary } from '../../filters/utils/getFilterSummary.util';
import { readSearchText } from './readSearchText.util';
import { styles } from './TableQuickSearch.stylex';
import { useQuickSearch } from './useQuickSearch.hook';

export const TableQuickSearch = ({
  column,
  placeholder,
}: TableQuickSearchProps) => {
  const inputId = useId();
  const summaryId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const isLoading = useGetTableIsLoading();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const totalRows = useGetTableTotalRows();
  const { change, filter, hasSearched, search, text } = useQuickSearch(
    column.key,
  );
  const summary =
    readSearchText(filter) === ''
      ? getFilterSummary({ column, filter, locale, translations })
      : undefined;

  const announcement =
    hasSearched && !isLoading ? translations.table.rowCount(totalRows) : '';

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    change(target.value);
  };

  const handleClear = () => {
    search('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      search(text);
    }

    if (text === '' || event.key !== 'Escape') return;

    event.preventDefault();
    event.stopPropagation();
    search('');
  };

  return (
    <div {...stylex.props(styles.field)}>
      <LabelledControl controlId={inputId} label={column.label}>
        <div {...stylex.props(styles.box)}>
          <TextInput
            aria-describedby={summary === undefined ? undefined : summaryId}
            autoComplete='off'
            customStylex={styles.input}
            disabled={isPlaceholder}
            enterKeyHint='search'
            id={inputId}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            ref={inputRef}
            type='search'
            value={text}
            {...PASSWORD_MANAGER_IGNORE_PROPS}
          />
          {text !== '' && !isPlaceholder && (
            <Button
              aria-label={translations.select.clearSearch}
              customStylex={styles.clear}
              icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
              onClick={handleClear}
              size='embedded'
              variant='ghost'
            />
          )}
        </div>
      </LabelledControl>
      {summary !== undefined && (
        <Text id={summaryId} size='sm' tone='secondary'>
          {summary}
        </Text>
      )}
      <output {...stylex.props(accessibility.visuallyHidden)}>
        {announcement}
      </output>
    </div>
  );
};
