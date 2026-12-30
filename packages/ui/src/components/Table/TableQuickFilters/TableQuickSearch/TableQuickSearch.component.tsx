import type { ChangeEvent, KeyboardEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { useId, useRef } from 'react';

import { Button } from '#ui/components/Button';
import { LabelledControl } from '#ui/components/Form/fields/LabelledControl/LabelledControl.component';
import { MenuCloseIcon } from '#ui/components/Icons';
import { TextInput } from '#ui/components/TextInput';
import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableQuickSearchProps } from './TableQuickSearch.types';

import { useGetTableLocale } from '../../contexts/TableConfig/meta/selectors';
import { useGetTableHasPlaceholderRows } from '../../contexts/TableData/data/selectors';
import { getFilterSummary } from '../../filters/utils/getFilterSummary.util';
import { TableQuickField } from '../TableQuickField/TableQuickField.component';
import { readSearchText } from './readSearchText.util';
import { styles } from './TableQuickSearch.stylex';
import { useQuickSearch } from './useQuickSearch.hook';

export const TableQuickSearch = ({
  column,
  onWrite,
  placeholder,
}: TableQuickSearchProps) => {
  const inputId = useId();
  const summaryId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const isPlaceholder = useGetTableHasPlaceholderRows();
  const { change, filter, search, text } = useQuickSearch({
    columnKey: column.key,
    controlId: inputId,
    onWrite,
  });
  const summary =
    readSearchText(filter) === ''
      ? getFilterSummary({ column, filter, locale, translations })
      : undefined;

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
    <TableQuickField summary={summary} summaryId={summaryId}>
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
    </TableQuickField>
  );
};
