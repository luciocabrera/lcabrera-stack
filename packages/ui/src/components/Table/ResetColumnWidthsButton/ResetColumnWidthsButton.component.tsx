import { Button } from '#ui/components/Button';
import { EraserIcon } from '#ui/components/Icons';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ResetColumnWidthsButtonProps } from './ResetColumnWidthsButton.types';

import { useClearColumnSizing } from '../contexts/TableConfig/columns/actions/useClearColumnSizing.hook';
import { useGetColumnSizing } from '../contexts/TableConfig/columns/selectors';

export const ResetColumnWidthsButton = ({
  customStylex,
  isDisabled = false,
  onReset,
}: ResetColumnWidthsButtonProps) => {
  const { commands } = useTranslations();
  const clearColumnSizing = useClearColumnSizing();
  const isAnyResized = Object.keys(useGetColumnSizing()).length > 0;

  return (
    <Button
      customStylex={customStylex}
      icon={<EraserIcon size={16} />}
      isDisabled={isDisabled || !isAnyResized}
      onClick={() => {
        clearColumnSizing();
        onReset?.();
      }}
      orientation='horizontal'
      size='mini'
      variant='ghost'
    >
      {commands.resetColumnWidths}
    </Button>
  );
};
