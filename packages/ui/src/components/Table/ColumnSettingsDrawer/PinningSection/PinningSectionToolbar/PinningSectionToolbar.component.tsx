import * as stylex from '@stylexjs/stylex';

import { ClearResetToolbarButtons } from '#ui/components/Table/ColumnSettingsDrawer/ClearResetToolbarButtons/ClearResetToolbarButtons.component';
import { resolveColumnPinningTitle } from '#ui/components/Table/utils/resolveColumnPinningTitle.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { PinningSectionToolbarProps } from './PinningSectionToolbar.types';

import {
  useResetColumnPinning,
  useSetColumnPinning,
} from '../../ColumnDrawerContext/actions';
import { useGetColumnPinning } from '../../ColumnDrawerContext/selectors';
import { styles } from './PinningSectionToolbar.stylex';

export const PinningSectionToolbar = ({
  isBusy = false,
  layoutLock,
  variant = 'footer',
}: PinningSectionToolbarProps) => {
  const translations = useTranslations();
  const columnPinning = useGetColumnPinning();
  const setColumnPinning = useSetColumnPinning();
  const resetColumnPinning = useResetColumnPinning();

  const clearTitle = resolveColumnPinningTitle({ layoutLock, translations });
  const hasPinning = columnPinning !== undefined && layoutLock !== 'group-key';

  const handleClear = () => {
    setColumnPinning();
  };

  return (
    <div
      {...stylex.props(
        variant === 'toolbar' ? styles.toolbar : styles.container,
      )}
    >
      <ClearResetToolbarButtons
        clearLabel={translations.columnSettings.pinningClear}
        {...(clearTitle !== undefined && { clearTitle })}
        hasValue={hasPinning}
        isBusy={isBusy}
        onClear={handleClear}
        onReset={resetColumnPinning}
        resetLabel={translations.columnSettings.pinningReset}
        variant={variant}
      />
    </div>
  );
};
