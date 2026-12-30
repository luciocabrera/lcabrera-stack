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

export const QuickActionsSection = ({
  isBusy = false,
}: QuickActionsSectionProps) => {
  const { table, tableSettings } = useTranslations();
  const { offeredActions, quickActionsKey } = use(TablePresentationContext);
  const quickActions = useGetDraftQuickActions();
  const setChoices = useSetTableChoices();
  if (quickActionsKey === undefined || offeredActions.length === 0) return;

  const areOn = quickActions.length > 0;
  const labels = { sortSigns: table.sortSigns, view: table.viewMode };

  return (
    <>
      <SidePanelSectionHeader title={tableSettings.quickActions} />
      <TableChoiceCheckbox
        isChecked={areOn}
        isDisabled={isBusy}
        label={tableSettings.quickActionsShow}
        onChange={(isOn) => {
          setChoices({ quickActions: isOn ? offeredActions : [] });
        }}
      />
      {Boolean(areOn) && (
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
