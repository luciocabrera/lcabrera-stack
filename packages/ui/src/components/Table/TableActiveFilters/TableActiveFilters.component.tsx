import * as stylex from '@stylexjs/stylex';
import { use, useRef } from 'react';

import { Button } from '#ui/components/Button';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { useClearColumnFilters } from '../contexts/TableConfig/columns/actions';
import {
  useSetTableDrawersOpenState,
  useSetTableSettingsSelectedTab,
} from '../contexts/TableConfig/meta/actions';
import { useGetTableDensity } from '../contexts/TableConfig/meta/selectors';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { useTableWrapperRef } from '../contexts/TableWrapper';
import { useReaderSort } from '../hooks/useReaderSort.hook';
import { TABLE_DENSITY_SCALE } from '../Table.constants';
import { focusSearchOrTable } from '../TableEmptyState/TableEmptyStateAction/TableEmptyStateFilterActions/focusSearchOrTable.service';
import { TableOwnControls } from '../TableOwnControls/TableOwnControls.component';
import { focusChipAt } from './focusChipAt.service';
import { focusGridSettings } from './focusGridSettings.service';
import { TableActiveFilterChip } from './TableActiveFilterChip/TableActiveFilterChip.component';
import { styles } from './TableActiveFilters.stylex';
import { TableShownRows } from './TableShownRows/TableShownRows.component';
import { useActiveFilterChips } from './useActiveFilterChips.hook';
import { useFittingChips } from './useFittingChips.hook';

export const TableActiveFilters = () => {
  const lineRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useTableWrapperRef();
  const { table } = useTranslations();
  const { activeFilterChips, features } = use(TablePresentationContext);
  const { paddingInline } = TABLE_DENSITY_SCALE[useGetTableDensity()];
  const { activeKeys, chips } = useActiveFilterChips();
  const {
    isStartingSort,
    restore,
    restoreText,
    returnsToStart,
    sortText: readerSortText,
  } = useReaderSort();
  const clearColumnFilters = useClearColumnFilters<Record<string, unknown>>();
  const setDrawersOpenState = useSetTableDrawersOpenState();
  const setSettingsTab = useSetTableSettingsSelectedTab();
  const sortText =
    activeFilterChips === 'none' || isStartingSort ? undefined : readerSortText;
  const fitting = useFittingChips({
    lineRef,
    names: String(
      chips.map(({ text }) =>
        JSON.stringify([sortText, activeKeys.length, text]),
      ),
    ),
  });
  const hiddenTexts = chips.slice(fitting).map(({ text }) => text);
  const hiddenCount = hiddenTexts.length;
  const hasChips = chips[0] !== undefined;

  const focusOutsideLine = () => {
    if (!focusGridSettings(wrapperRef.current)) focusSearchOrTable(wrapperRef);
  };

  const focusAfterRemoving = (place: number) => {
    requestAnimationFrame(() => {
      if (!focusChipAt({ line: lineRef.current, place })) focusOutsideLine();
    });
  };

  const handleClear = () => {
    clearColumnFilters(activeKeys);
    focusOutsideLine();
  };

  const handleMore = () => {
    setSettingsTab('filters');
    setDrawersOpenState({
      isColumnSettingsOpen: false,
      isTableSettingsOpen: true,
    });
  };

  const sortPlaces = sortText === undefined ? 0 : 1;

  return (
    <TableOwnControls>
      <div
        data-testid='table-active-filters'
        ref={lineRef}
        {...stylex.props(styles.line, styles.inset(spacing[paddingInline]))}
      >
        <TableShownRows />
        {sortText !== undefined && (
          <span data-fixed {...stylex.props(styles.sortBox)}>
            <TableActiveFilterChip
              kind='sort'
              onRemove={() => {
                restore();
                focusAfterRemoving(0);
              }}
              removeText={
                returnsToStart
                  ? `${sortText}. ${restoreText}`
                  : `${restoreText}: ${sortText}`
              }
              returnsToStart={returnsToStart}
              text={sortText}
            />
          </span>
        )}
        <div {...stylex.props(styles.chips)}>
          {chips.map(({ isRequired, key, text }, index) => (
            <TableActiveFilterChip
              isHidden={index >= fitting}
              key={key}
              kind='filter'
              onRemove={
                isRequired
                  ? undefined
                  : () => {
                      clearColumnFilters([key]);
                      focusAfterRemoving(index + sortPlaces);
                    }
              }
              text={text}
            />
          ))}
        </div>
        {hiddenCount !== 0 &&
          (features.settings ? (
            <Button
              aria-label={table.moreFilters(hiddenCount)}
              customStylex={styles.action}
              onClick={handleMore}
              size='sm'
              variant='ghost'
            >
              {`+${hiddenCount}`}
            </Button>
          ) : (
            <span title={hiddenTexts.join(', ')}>{`+${hiddenCount}`}</span>
          ))}
        {activeKeys[0] !== undefined && (
          <span
            data-fixed
            {...stylex.props(
              styles.action,
              features.settings && hasChips && styles.roomForChips,
            )}
          >
            <Button
              customStylex={styles.action}
              onClick={handleClear}
              size='sm'
              variant='ghost'
            >
              {table.clearFilters}
            </Button>
          </span>
        )}
      </div>
    </TableOwnControls>
  );
};
