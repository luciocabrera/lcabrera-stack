import * as stylex from '@stylexjs/stylex';

import {
  SidePanelSectionHeader,
  SidePanelSectionMain,
} from '#ui/components/SidePanel';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { FilterSectionProps } from './FilterSection.types';

import { FilterInputs } from '../../filters/FilterInputs';
import { useSetColumnFilter } from '../ColumnDrawerContext/actions';
import { useGetColumnFilter } from '../ColumnDrawerContext/selectors';
import { styles } from './FilterSection.stylex';
import { FilterSectionToolbar } from './FilterSectionToolbar';

export const FilterSection = <TData,>({
  columnKey,
  isBusy = false,
}: FilterSectionProps<TData>) => {
  const labels = useLabels();
  const columnFilter = useGetColumnFilter();
  const setColumnFilter = useSetColumnFilter();

  return (
    <SidePanelSectionMain>
      <div {...stylex.props(styles.section)}>
        <SidePanelSectionHeader
          title={labels.columnSettings.filter}
          toolbar={<FilterSectionToolbar isBusy={isBusy} variant='toolbar' />}
        />
        <FilterInputs
          columnKey={columnKey}
          filter={columnFilter}
          onChange={setColumnFilter}
          shouldFillHeight
        />
      </div>
      <FilterSectionToolbar isBusy={isBusy} />
    </SidePanelSectionMain>
  );
};
