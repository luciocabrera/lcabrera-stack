import { use } from 'react';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableSortSignsSwitchProps } from './TableSortSignsSwitch.types';

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { useHasTableCards } from '../../hooks';
import { useTableWidthRem } from '../../hooks/useTableWidthRem.hook';
import { TableChoiceCheckbox } from '../TableChoiceCheckbox/TableChoiceCheckbox.component';
import { isShowingCards } from '../utils/isShowingCards.util';

export const TableSortSignsSwitch = ({
  areShown,
  isDisabled = false,
  onChange,
  view,
}: TableSortSignsSwitchProps) => {
  const { table } = useTranslations();
  const { compactBelow } = use(TablePresentationContext);
  const hasCards = useHasTableCards();
  const widthRem = useTableWidthRem();
  const isInCards =
    hasCards && isShowingCards({ compactBelow, view, widthRem });

  return (
    <TableChoiceCheckbox
      isChecked={areShown}
      isDisabled={isDisabled || isInCards}
      isReasonHidden={!isInCards}
      label={table.sortSigns}
      onChange={onChange}
      reason={hasCards ? table.sortSignsInCards : undefined}
    />
  );
};
