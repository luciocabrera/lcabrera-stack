import * as stylex from '@stylexjs/stylex';

import type { DraggableItem } from '#ui/components/DraggableList';

import { DraggableList } from '#ui/components/DraggableList';
import { InfoBox } from '#ui/components/InfoBox';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ActiveAggregateListProps } from './ActiveAggregateList.types';

import { useReorderColumnAggregates } from '../../TableDrawerContext/actions';
import { useGetGroupingAggregates } from '../../TableDrawerContext/selectors';
import { GroupingSectionToolbar } from '../GroupingSectionToolbar';
import { toAggregateItems } from '../utils';
import { styles } from './ActiveAggregateList.stylex';
import { AggregateItemContent } from './AggregateItemContent';

export const ActiveAggregateList = ({
  isBusy = false,
}: ActiveAggregateListProps) => {
  const translations = useTranslations();
  const columns = useGetColumns();
  const aggregates = useGetGroupingAggregates();
  const reorderColumnAggregates = useReorderColumnAggregates();

  const aggregateItems = toAggregateItems({
    aggregates,
    columns,
    translations,
  });

  const handleReorder = (reorderedItems: DraggableItem[]) => {
    reorderColumnAggregates(reorderedItems.map((item) => item.id));
  };

  const draggableItems: DraggableItem[] = aggregateItems.map((item) => ({
    content: <AggregateItemContent isBusy={isBusy} item={item} />,
    groupId: item.columnKey,
    id: item.id,
    label: item.label,
  }));

  return (
    <SidePanelSection>
      <SidePanelSectionHeader
        title={translations.grouping.aggregates(aggregateItems.length)}
        toolbar={
          <GroupingSectionToolbar
            isBusy={isBusy}
            scope='aggregates'
            variant='toolbar'
          />
        }
      />
      {aggregateItems.length === 0 ? (
        <InfoBox>{translations.grouping.aggregatesEmpty}</InfoBox>
      ) : (
        <div {...stylex.props(styles.aggregateList)}>
          <DraggableList
            isBusy={isBusy}
            items={draggableItems}
            onOrderChange={handleReorder}
          />
        </div>
      )}
    </SidePanelSection>
  );
};
