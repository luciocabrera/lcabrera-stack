import * as stylex from '@stylexjs/stylex';
import { use } from 'react';

import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { TableChoiceCheckbox } from '#ui/components/Table/TableSettingsMenu/TableChoiceCheckbox/TableChoiceCheckbox.component';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { QuickActionsSectionProps } from './QuickActionsSection.types';

import { useSetTableChoices } from '../../../TableDrawerContext/actions';
import { useGetDraftQuickActions } from '../../../TableDrawerContext/selectors';
import { styles } from '../TableChoicesSection.stylex';

export const QuickActionsSection = ({ isBusy }: QuickActionsSectionProps) => {
  const { table, tableSettings } = useTranslations();
  const { offeredActions } = use(TablePresentationContext);
  const quickActions = useGetDraftQuickActions();
  const setChoices = useSetTableChoices();
  if (offeredActions.length === 0) return;

  const areOff = quickActions.length === 0;
  const labels = { sortSigns: table.sortSigns, view: table.viewMode };

  return (
    <>
      <SidePanelSectionHeader title={tableSettings.quickActions} />
      <TableChoiceCheckbox
        isChecked={!areOff}
        isDisabled={isBusy}
        label={tableSettings.quickActionsShow}
        onChange={(isOn) => {
          setChoices({ quickActions: isOn ? offeredActions : [] });
        }}
      />
      {!areOff && (
        <fieldset
          aria-label={tableSettings.quickActions}
          {...stylex.props(styles.nested)}
        >
          {offeredActions.map((action) => (
            <TableChoiceCheckbox
              isChecked={quickActions.includes(action)}
              isDisabled={isBusy}
              key={action}
              label={labels[action]}
              onChange={(isPicked) => {
                setChoices({
                  quickActions: offeredActions.filter((offered) =>
                    offered === action
                      ? isPicked
                      : quickActions.includes(offered),
                  ),
                });
              }}
            />
          ))}
        </fieldset>
      )}
    </>
  );
};
