import * as stylex from '@stylexjs/stylex';

import { ClearResetToolbarButtons } from '#ui/components/Table/ColumnSettingsDrawer/ClearResetToolbarButtons/ClearResetToolbarButtons.component';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FilterSectionToolbarProps } from './FilterSectionToolbar.types';

import {
  useResetColumnFilter,
  useSetColumnFilter,
} from '../../ColumnDrawerContext/actions';
import { useGetColumnFilter } from '../../ColumnDrawerContext/selectors';
import { styles } from './FilterSectionToolbar.stylex';

export const FilterSectionToolbar = ({
  isBusy = false,
  variant = 'footer',
}: FilterSectionToolbarProps) => {
  const translations = useTranslations();
  const columnFilter = useGetColumnFilter();

  const setColumnFilter = useSetColumnFilter();
  const resetColumnFilter = useResetColumnFilter();

  const hasFilter = columnFilter !== undefined;

  const handleClear = () => {
    setColumnFilter();
  };

  return (
    <div
      {...stylex.props(
        variant === 'toolbar' ? styles.toolbar : styles.container,
      )}
    >
      <ClearResetToolbarButtons
        clearLabel={translations.columnSettings.filterClear}
        hasValue={hasFilter}
        isBusy={isBusy}
        onClear={handleClear}
        onReset={resetColumnFilter}
        resetLabel={translations.columnSettings.filterReset}
        variant={variant}
      />
    </div>
  );
};
