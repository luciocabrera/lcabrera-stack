import * as stylex from '@stylexjs/stylex';

import { ClearResetToolbarButtons } from '#ui/components/Table/ColumnSettingsDrawer/ClearResetToolbarButtons/ClearResetToolbarButtons.component';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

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
  const translations = useTranslations();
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
        clearLabel={translations.columnSettings.sortingClear}
        hasValue={hasSorting}
        isBusy={isBusy}
        onClear={handleClear}
        onReset={resetColumnSorting}
        resetLabel={translations.columnSettings.sortingReset}
        variant={variant}
      />
    </div>
  );
};
