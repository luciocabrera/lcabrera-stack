import { use } from 'react';

import { InfoBox } from '#ui/components/InfoBox';
import {
  SidePanelSectionHeader,
  SidePanelSectionMain,
} from '#ui/components/SidePanel';
import { TableDensityContext } from '#ui/components/Table/contexts/TableConfig/TableDensityContext.context';
import { resolveTableDensity } from '#ui/components/Table/utils/resolveTableDensity.util';
import { useLabels } from '#ui/hooks/useLabels.hook';

import type { DisplaySettingsSectionProps } from './DisplaySettingsSection.types';

import {
  useSetDensity,
  useSetHeaderDensity,
} from '../TableDrawerContext/actions';
import {
  useGetDensity,
  useGetHeaderDensity,
} from '../TableDrawerContext/selectors';
import { ColumnWidthsSection } from './ColumnWidthsSection/ColumnWidthsSection.component';
import { DensitySection } from './DensitySection/DensitySection.component';
import { TitleBarDensitySection } from './TitleBarDensitySection/TitleBarDensitySection.component';
import { toFollowsRowsLabel } from './utils/toFollowsRowsLabel.util';

export const DisplaySettingsSection = ({
  isBusy = false,
  ...props
}: DisplaySettingsSectionProps) => {
  const labels = useLabels();
  const defaults = use(TableDensityContext);
  const density = useGetDensity();
  const headerDensity = useGetHeaderDensity();
  const setDensity = useSetDensity();
  const setHeaderDensity = useSetHeaderDensity();
  const defaultDensity = resolveTableDensity({ defaults, state: {} }).density;

  return (
    <SidePanelSectionMain {...props}>
      <ColumnWidthsSection isBusy={isBusy} />

      <InfoBox>{labels.tableSettings.widthHint}</InfoBox>

      <SidePanelSectionHeader title={labels.tableSettings.density} />

      <DensitySection
        defaultLabel={labels.tableSettings.densityDefault(
          labels.densities[defaultDensity],
        )}
        describeHeight={labels.tableSettings.densityRowsHeight}
        isBusy={isBusy}
        name='table-density'
        onChange={setDensity}
        title={labels.tableSettings.densityRows}
        value={density}
      />

      <DensitySection
        defaultLabel={toFollowsRowsLabel({
          defaultDensity: defaults.headerDensity,
          labels,
        })}
        describeHeight={labels.tableSettings.densityHeadersHeight}
        isBusy={isBusy}
        name='table-header-density'
        onChange={setHeaderDensity}
        title={labels.tableSettings.densityHeaders}
        value={headerDensity}
      />

      <TitleBarDensitySection isBusy={isBusy} />
    </SidePanelSectionMain>
  );
};
