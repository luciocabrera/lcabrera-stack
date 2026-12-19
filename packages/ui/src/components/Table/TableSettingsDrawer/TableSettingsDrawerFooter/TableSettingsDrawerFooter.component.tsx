import { ActionButtons } from '#ui/components/ActionButtons';
import { SidePanelFooter } from '#ui/components/SidePanel';
import { useNotifyAction } from '#ui/contexts/NotificationContext/actions';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { TableSettingsDrawerFooterProps } from './TableSettingsDrawerFooter.types';

import { isFilterValid } from '../FiltersSection/utils/isFilterValid.util';
import { useCancelTableSettings } from '../hooks/useCancelTableSettings.hook';
import { useCloseTableSettingsIfUnpinned } from '../hooks/useCloseTableSettingsIfUnpinned.hook';
import { useBatchSetTableDrawerSettings } from '../TableDrawerContext/actions';
import { useGetColumnFilters } from '../TableDrawerContext/selectors';

export const TableSettingsDrawerFooter = ({
  isBusy = false,
}: TableSettingsDrawerFooterProps) => {
  const labels = useLabels();
  const batchSetTableDrawerSettings = useBatchSetTableDrawerSettings();
  const cancelTableSettings = useCancelTableSettings({ isBusy });
  const closeTableSettingsIfUnpinned = useCloseTableSettingsIfUnpinned();
  const notify = useNotifyAction();

  const filters = useGetColumnFilters();
  const areFiltersValid = Object.values(filters).every((f) => isFilterValid(f));

  const handleAccept = () => {
    if (isBusy) {
      return;
    }

    if (!areFiltersValid) {
      notify({
        message: labels.tableSettings.invalidFilters,
        placement: 'bottom-right',
        title: labels.tableSettings.invalidFiltersTitle,
        variant: 'warning',
      });
      return;
    }

    batchSetTableDrawerSettings();
    closeTableSettingsIfUnpinned();
  };

  return (
    <SidePanelFooter>
      <ActionButtons
        actions={[
          {
            label: labels.common.accept,
            onClick: handleAccept,
            variant: 'primary',
          },
          {
            label: labels.common.cancel,
            onClick: cancelTableSettings,
          },
        ]}
        isBusy={isBusy}
      />
    </SidePanelFooter>
  );
};
