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
  const labelId = useId();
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
    <label {...stylex.props(styles.signs, isInCards && styles.signsDisabled)}>
      <Checkbox
        aria-describedby={isInCards ? reasonId : undefined}
        aria-labelledby={labelId}
        customStylex={styles.signsBox}
        isChecked={features.sortSign}
        isDisabled={isInCards}
        onChange={({ target }) => {
          setSortSigns({ isShown: target.checked, key: sortSignKey });
        }}
      />
      <span>
        <Text
          as='span'
          id={labelId}
          size='sm'
          tone={isInCards ? 'tertiary' : undefined}
        >
          {table.sortSigns}
        </Text>
        {Boolean(isInCards) && (
          <>
            <br />
            <Text as='span' id={reasonId} size='sm' tone='secondary'>
              {table.sortSignsInCards}
            </Text>
          </>
        )}
      </span>
    </label>
  );
};
