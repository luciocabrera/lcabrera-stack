import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { MenuCloseIcon } from '#ui/components/Icons';
import { useGetDeclaredColumn } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { useSetTableSettingsExpandedFilters } from '#ui/components/Table/contexts/TableConfig/meta/actions';
import {
  useGetTableLocale,
  useGetTableSettingsExpandedFilters,
} from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { getFilterSummary } from '#ui/components/Table/filters/utils/getFilterSummary.util';
import { ICON_SIZE_MD } from '#ui/design-system/constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FilterItemHeaderProps } from './FilterItemHeader.types';

import { useGetColumnFilters } from '../../../../TableDrawerContext/selectors';
import { isFilterValid } from '../../../utils/isFilterValid.util';
import { styles } from '../FilterItem.stylex';
import { useRemoveFilterItem } from '../useRemoveFilterItem.hook';

export const FilterItemHeader = ({
  columnKey,
  isBusy,
}: FilterItemHeaderProps) => {
  const translations = useTranslations();
  const locale = useGetTableLocale();
  const filters = useGetColumnFilters();
  const column = useGetDeclaredColumn(columnKey);
  const expandedFilters = useGetTableSettingsExpandedFilters();
  const setExpandedFilters = useSetTableSettingsExpandedFilters();
  const removeFilterItem = useRemoveFilterItem();

  const label = column?.label ?? columnKey;
  const isExpanded = expandedFilters.includes(columnKey);
  const filter = filters[columnKey];
  const isValid = isFilterValid(filter);
  const summary =
    column === undefined || isExpanded
      ? undefined
      : getFilterSummary({ column, filter, locale, translations });

  const handleToggleExpanded = () => {
    setExpandedFilters(
      isExpanded
        ? expandedFilters.filter((key) => key !== columnKey)
        : [...expandedFilters, columnKey],
    );
  };

  const handleRemove = () => {
    removeFilterItem(columnKey);
  };

  return (
    <div {...stylex.props(styles.filterItemHeader)}>
      <button
        {...stylex.props(styles.filterToggle)}
        disabled={isBusy}
        onClick={handleToggleExpanded}
        type='button'
      >
        <span {...stylex.props(styles.filterToggleIcon)}>
          {isExpanded ? '▼' : '▶'}
        </span>
        <span
          title={summary === undefined ? undefined : label}
          {...stylex.props(
            styles.filterItemLabel,
            summary !== undefined && styles.filterItemLabelBesideSummary,
          )}
        >
          {label}
          {summary !== undefined && ': '}
          {!isValid && (
            <span {...stylex.props(styles.invalidBadge)}>
              {' '}
              ⚠️ {translations.tableSettings.invalidFilter}
            </span>
          )}
        </span>
        {summary !== undefined && (
          <span {...stylex.props(styles.filterItemSummary)} title={summary}>
            {summary}
          </span>
        )}
      </button>
      <Button
        aria-label={translations.tableSettings.removeFilter(label)}
        icon={<MenuCloseIcon size={ICON_SIZE_MD} />}
        isBusy={isBusy}
        onClick={handleRemove}
        size='mini'
        tooltipContent={translations.tableSettings.removeFilter(label)}
        variant='ghost'
      />
    </div>
  );
};
