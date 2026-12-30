import * as stylex from '@stylexjs/stylex';

import type { DraggableItem } from '#ui/components/DraggableList';

import { DraggableList } from '#ui/components/DraggableList';
import { InfoBox } from '#ui/components/InfoBox';
import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook';
import { useGetTableIsGroupingLocked } from '#ui/components/Table/contexts/TableConfig/meta/selectors';
import { MAX_TABLE_GROUP_KEYS } from '#ui/components/Table/Table.constants';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { ActiveGroupKeyListProps } from './ActiveGroupKeyList.types';

import { useSetGroupKeys } from '../../TableDrawerContext/actions';
import { useGetGroupingKeys } from '../../TableDrawerContext/selectors';
import { GroupingSectionToolbar } from '../GroupingSectionToolbar';
import { toGroupKeyItems } from '../utils';
import { styles } from './ActiveGroupKeyList.stylex';
import { GroupKeyItemContent } from './GroupKeyItemContent';

export const ActiveGroupKeyList = ({
  isBusy = false,
}: ActiveGroupKeyListProps) => {
  const translations = useTranslations();
  const columns = useGetColumns();
  const groupingKeys = useGetGroupingKeys();
  const isGroupingLocked = useGetTableIsGroupingLocked();
  const setGroupKeys = useSetGroupKeys();

  const groupKeyItems = toGroupKeyItems({ columns, keys: groupingKeys });

  const handleRemove = (columnKey: string) => {
    setGroupKeys(groupingKeys.filter((key) => key !== columnKey));
  };

  const handleReorder = (reorderedItems: DraggableItem[]) => {
    setGroupKeys(reorderedItems.map((item) => item.id));
  };

  const draggableItems: DraggableItem[] = groupKeyItems.map((item, index) => ({
    content: (
      <GroupKeyItemContent
        isBusy={isBusy}
        item={item}
        level={index + 1}
        onRemove={handleRemove}
      />
    ),
    id: item.columnKey,
    label: item.label,
  }));

  return (
    <SidePanelSection>
      <SidePanelSectionHeader
        title={translations.grouping.keys(
          isGroupingLocked
            ? { count: groupKeyItems.length }
            : {
                count: groupKeyItems.length,
                limit: MAX_TABLE_GROUP_KEYS,
              },
        )}
        toolbar={
          <GroupingSectionToolbar
            isBusy={isBusy}
            scope='keys'
            variant='toolbar'
          />
        }
      />
      {groupKeyItems.length === 0 && (
        <InfoBox>
          {isGroupingLocked
            ? translations.grouping.keysEmptyLocked
            : translations.grouping.keysEmpty}
        </InfoBox>
      )}
      {groupKeyItems.length > 0 && (
        <div {...stylex.props(styles.groupKeyList)}>
          {isGroupingLocked ? (
            draggableItems.map((item) => (
              <div key={item.id}>{item.content}</div>
            ))
          ) : (
            <DraggableList
              isBusy={isBusy}
              items={draggableItems}
              onOrderChange={handleReorder}
            />
          )}
        </div>
      )}
    </SidePanelSection>
  );
};
