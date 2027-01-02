import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import type { DraggableItem } from '#ui/components/DraggableList';

import { DraggableList } from '#ui/components/DraggableList';
import { RefreshIcon } from '#ui/components/Icons';
import { InfoBox } from '#ui/components/InfoBox';
import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useQuickFilterBar } from '#ui/components/Table/hooks/useQuickFilterBar.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { FilterBarSectionProps } from './FilterBarSection.types';

import { SectionToolbar } from '../../SectionToolbar';
import { SwitchListItem } from '../../SwitchListItem/SwitchListItem.component';
import { useSetTableChoices } from '../../TableDrawerContext/actions';
import { useGetDraftQuickFilters } from '../../TableDrawerContext/selectors';
import { styles } from './FilterBarSection.stylex';

export const FilterBarSection = ({ isBusy }: FilterBarSectionProps) => {
  const { tableSettings } = useTranslations();
  const { quickFiltersKey } = use(TablePresentationContext);
  const columns = useGetColumns();
  const { defaultChoices, fixedKeys } = useQuickFilterBar();
  const quickFilters = useGetDraftQuickFilters();
  const setChoices = useSetTableChoices();

  if (quickFiltersKey === undefined || defaultChoices.length === 0) return;

  const labels = new Map(columns.map(({ key, label }) => [String(key), label]));
  const rows = [
    ...fixedKeys.map((columnKey) => ({
      columnKey,
      isLocked: true,
      isShown: true,
    })),
    ...quickFilters.map((choice) => ({ ...choice, isLocked: false })),
  ];

  const handleOrderChange = (reordered: DraggableItem[]) => {
    setChoices({
      quickFilters: reordered.flatMap(({ id }) =>
        quickFilters.filter(({ columnKey }) => columnKey === id),
      ),
    });
  };

  const items = rows.map(({ columnKey, isLocked, isShown }) => {
    const label = labels.get(columnKey) ?? columnKey;

    const handleShownChange = (isShowing: boolean) => {
      setChoices({
        quickFilters: quickFilters.map((choice) =>
          choice.columnKey === columnKey
            ? { columnKey, isShown: isShowing }
            : choice,
        ),
      });
    };

    return {
      content: (
        <SwitchListItem
          isBusy={isBusy}
          isLocked={isLocked}
          label={label}
          switches={[
            {
              isChecked: isShown,
              label: tableSettings.showColumn,
              onChange: handleShownChange,
            },
          ]}
        />
      ),
      id: columnKey,
      isDraggable: !isLocked,
      label,
    };
  });

  return (
    <div {...stylex.props(styles.section)}>
      <SidePanelSectionHeader
        title={tableSettings.filterBar({
          count: rows.filter(({ isShown }) => isShown).length,
          limit: rows.length,
        })}
        toolbar={
          <SectionToolbar
            buttons={[
              {
                icon: RefreshIcon,
                label: tableSettings.filterBarReset,
                onClick: () => {
                  setChoices({ quickFilters: defaultChoices });
                },
              },
            ]}
            isBusy={isBusy}
            variant='toolbar'
          />
        }
      />
      <InfoBox>{tableSettings.filterBarHint}</InfoBox>
      <DraggableList
        isBusy={isBusy}
        items={items}
        onOrderChange={handleOrderChange}
      />
    </div>
  );
};
