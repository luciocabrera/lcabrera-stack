import { ActionButtons } from '#ui/components/ActionButtons';
import { SidePanelFooter } from '#ui/components/SidePanel';
import { useLabels } from '#ui/hooks/useLabels.hook';

import {
  useGetTableIsLoading,
  useGetTableIsLoadingMore,
} from '../../contexts/TableData/data/selectors';
import { useBatchSetColumnDrawerSettings } from '../ColumnDrawerContext/actions';
import { useCancelColumnSettings } from '../hooks/useCancelColumnSettings.hook';

export const ColumnSettingsDrawerFooter = () => {
  const labels = useLabels();
  const isLoading = useGetTableIsLoading();
  const isLoadingMore = useGetTableIsLoadingMore();

  const isBusy = isLoading || isLoadingMore;
  const batchSetColumnDrawerSettings = useBatchSetColumnDrawerSettings();
  const cancelColumnSettings = useCancelColumnSettings({ isBusy });

  const handleAccept = () => {
    if (isBusy) {
      return;
    }

    batchSetColumnDrawerSettings();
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
            onClick: cancelColumnSettings,
          },
        ]}
        isBusy={isBusy}
      />
    </SidePanelFooter>
  );
};
