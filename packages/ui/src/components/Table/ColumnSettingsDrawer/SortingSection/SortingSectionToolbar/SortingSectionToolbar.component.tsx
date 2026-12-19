import * as stylex from '@stylexjs/stylex';

import { ClearResetToolbarButtons } from '#ui/components/Table/ColumnSettingsDrawer/ClearResetToolbarButtons/ClearResetToolbarButtons.component';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { SortingSectionToolbarProps } from './SortingSectionToolbar.types';

import {
  useResetColumnSorting,
  useSetColumnSorting,
} from '../../ColumnDrawerContext/actions';
import { useGetColumnSorting } from '../../ColumnDrawerContext/selectors';
import { styles } from './SortingSectionToolbar.stylex';

export const SortingSectionToolbar = ({
  isBusy = false,
  variant = 'footer',
}: SortingSectionToolbarProps) => {
  const labels = useLabels();
  const sortDirection = useGetColumnSorting();
  const setColumnSorting = useSetColumnSorting();
  const resetColumnSorting = useResetColumnSorting();

  const hasSorting = sortDirection !== undefined;

  const handleClear = () => {
    setColumnSorting(undefined);
  };

  return (
    <div
      {...stylex.props(
        variant === 'toolbar' ? styles.toolbar : styles.container,
      )}
    >
      <ClearResetToolbarButtons
        clearLabel={labels.columnSettings.sortingClear}
        hasValue={hasSorting}
        isBusy={isBusy}
        onClear={handleClear}
        onReset={resetColumnSorting}
        resetLabel={labels.columnSettings.sortingReset}
        variant={variant}
      />
    </div>
  );
};
