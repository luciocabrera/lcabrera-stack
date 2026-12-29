import * as stylex from '@stylexjs/stylex';
import { use, useId, useState } from 'react';

import { Checkbox } from '#ui/components/Checkbox';
import { Text } from '#ui/components/Text';
import { useSetGlobalTableSortSigns } from '#ui/contexts/GlobalSettingsContext/actions';
import { useResizeObserver } from '#ui/hooks';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TableSortSignsSwitchProps } from './TableSortSignsSwitch.types';

import { TablePresentationContext } from '../../contexts/TableConfig/TablePresentationContext.context';
import { useTableContainerRef } from '../../contexts/TableWrapper';
import { useHasTableCards } from '../../hooks';
import { useTableView } from '../../hooks/useTableView.hook';
import { styles } from '../TableSettingsMenu.stylex';
import { isShowingCards } from '../utils/isShowingCards.util';
import { readRootFontSize } from '../utils/readRootFontSize.service';

export const TableSortSignsSwitch = ({
  sortSignKey,
}: TableSortSignsSwitchProps) => {
  const reasonId = useId();
  const { table } = useTranslations();
  const { compactBelow, features } = use(TablePresentationContext);
  const containerRef = useTableContainerRef();
  const hasCards = useHasTableCards();
  const view = useTableView();
  const setSortSigns = useSetGlobalTableSortSigns();
  const [widthRem, setWidthRem] = useState(Number.POSITIVE_INFINITY);
  const isInCards =
    hasCards && isShowingCards({ compactBelow, view, widthRem });

  useResizeObserver({
    getTarget: () => containerRef.current,
    onMeasure: ({ clientWidth }) => {
      setWidthRem(clientWidth / readRootFontSize());
    },
  });

  return (
    <div {...stylex.props(styles.signs)}>
      <Checkbox
        aria-describedby={isInCards ? reasonId : undefined}
        isChecked={features.sortSign}
        isDisabled={isInCards}
        label={table.sortSigns}
        onChange={({ target }) => {
          setSortSigns({ isShown: target.checked, key: sortSignKey });
        }}
      />
      {Boolean(isInCards) && (
        <Text as='span' id={reasonId} size='xs' tone='secondary'>
          {table.sortSignsInCards}
        </Text>
      )}
    </div>
  );
};
