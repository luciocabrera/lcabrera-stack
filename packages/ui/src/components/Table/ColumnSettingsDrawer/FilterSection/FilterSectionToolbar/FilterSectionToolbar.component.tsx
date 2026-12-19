import * as stylex from '@stylexjs/stylex';

import { ClearResetToolbarButtons } from '#ui/components/Table/ColumnSettingsDrawer/ClearResetToolbarButtons/ClearResetToolbarButtons.component';
import { useLabels } from '#ui/hooks/useLabels.hook';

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
  const labels = useLabels();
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
        clearLabel={labels.columnSettings.filterClear}
        hasValue={hasFilter}
        isBusy={isBusy}
        onClear={handleClear}
        onReset={resetColumnFilter}
        resetLabel={labels.columnSettings.filterReset}
        variant={variant}
      />
    </div>
  );
};
