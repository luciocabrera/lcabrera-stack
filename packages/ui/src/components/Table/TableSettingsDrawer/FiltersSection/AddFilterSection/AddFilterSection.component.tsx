import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { SidePanelSectionHeader } from '#ui/components/SidePanel';
import { VirtualSelect } from '#ui/components/VirtualSelect';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { AddFilterSectionProps } from './AddFilterSection.types';

import { styles } from './AddFilterSection.stylex';
import { useAddFilterSection } from './useAddFilterSection.hook';

export const AddFilterSection = ({
  isBusy = false,
  onDropdownOpenChange,
}: AddFilterSectionProps) => {
  const labels = useLabels();
  const {
    filterableColumnOptions,
    handleAddFilter,
    handleOpenChange,
    handleVirtualSelectChange,
    isDropdownOpen,
    selectedColumn,
  } = useAddFilterSection({ onDropdownOpenChange });

  return (
    <div {...stylex.props(styles.container)}>
      <SidePanelSectionHeader title={labels.tableSettings.addFilter} />
      <VirtualSelect
        isBusy={isBusy}
        mode='single'
        onChange={handleVirtualSelectChange}
        onOpenChange={handleOpenChange}
        options={filterableColumnOptions}
        placeholder={labels.tableSettings.columnPlaceholder}
        selected={selectedColumn ? [selectedColumn] : []}
      />
      {!isDropdownOpen && (
        <Button
          isBusy={isBusy}
          isDisabled={!selectedColumn}
          onClick={handleAddFilter}
          variant='primary'
        >
          {labels.common.add}
        </Button>
      )}
    </div>
  );
};
