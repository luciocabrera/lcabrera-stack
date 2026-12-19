import * as stylex from '@stylexjs/stylex';

import {
  SidePanelSection,
  SidePanelSectionHeader,
} from '#ui/components/SidePanel';
import { useGetColumns } from '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetColumns.hook';
import {
  ColumnWidthPresetButtons,
  useColumnWidthPresetToggle,
} from '#ui/components/Table/shared/ColumnWidthPresetButtons';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { ColumnWidthsSectionProps } from './ColumnWidthsSection.types';

import { useSetColumnsSizing } from '../../TableDrawerContext/actions';
import { buildPresetColumnSizing } from '../utils/buildPresetColumnSizing.util';
import { styles } from './ColumnWidthsSection.stylex';

export const ColumnWidthsSection = ({
  isBusy = false,
}: ColumnWidthsSectionProps) => {
  const labels = useLabels();
  const columns = useGetColumns();
  const setColumnsSizing = useSetColumnsSizing();

  const {
    handleToggleDefault,
    handleToggleMax,
    handleToggleMin,
    selectedPreset,
  } = useColumnWidthPresetToggle({
    onSelectPreset: (preset) =>
      setColumnsSizing(buildPresetColumnSizing({ columns, preset })),
  });

  const hasMinWidthsConfigured = columns.some((col) => col.minWidth);
  const hasMaxWidthsConfigured = columns.some((col) => col.maxWidth);

  return (
    <SidePanelSection>
      <SidePanelSectionHeader title={labels.tableSettings.columnWidths} />
      <div {...stylex.props(styles.buttonGroup)}>
        <ColumnWidthPresetButtons
          defaultLabel={labels.tableSettings.widthsReset}
          isBusy={isBusy}
          isMaxDisabled={!hasMaxWidthsConfigured}
          isMinDisabled={!hasMinWidthsConfigured}
          maxLabel={labels.tableSettings.widthsToMax}
          minLabel={labels.tableSettings.widthsToMin}
          onToggleDefault={handleToggleDefault}
          onToggleMax={handleToggleMax}
          onToggleMin={handleToggleMin}
          selectedPreset={selectedPreset}
        />
      </div>
    </SidePanelSection>
  );
};
