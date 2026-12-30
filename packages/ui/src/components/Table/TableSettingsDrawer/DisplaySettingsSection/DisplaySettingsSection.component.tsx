import { use } from 'react';

import { InfoBox } from '#ui/components/InfoBox';
import {
  SidePanelSectionHeader,
  SidePanelSectionMain,
} from '#ui/components/SidePanel';
import { TableDensityContext } from '#ui/components/Table/contexts/TableConfig/TableDensityContext.context';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { resolveTableDensity } from '#ui/components/Table/utils/resolveTableDensity.util';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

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
import { TableChoicesSection } from './TableChoicesSection/TableChoicesSection.component';
import { TitleBarDensitySection } from './TitleBarDensitySection/TitleBarDensitySection.component';
import { toFollowsRowsLabel } from './utils/toFollowsRowsLabel.util';

export const DisplaySettingsSection = ({
  isBusy = false,
  ...props
}: DisplaySettingsSectionProps) => {
  const translations = useTranslations();
  const defaults = use(TableDensityContext);
  const { features } = use(TablePresentationContext);
  const density = useGetDensity();
  const headerDensity = useGetHeaderDensity();
  const setDensity = useSetDensity();
  const setHeaderDensity = useSetHeaderDensity();
  const defaultDensity = resolveTableDensity({ defaults, state: {} }).density;

  return (
    <SidePanelSectionMain {...props}>
      <TableChoicesSection isBusy={isBusy} />

      {Boolean(features.settings) && (
        <>
          <ColumnWidthsSection isBusy={isBusy} />

          <InfoBox>{translations.tableSettings.widthHint}</InfoBox>

          <SidePanelSectionHeader title={translations.tableSettings.density} />

          <DensitySection
            defaultLabel={translations.tableSettings.densityDefault(
              translations.densities[defaultDensity],
            )}
            describeHeight={translations.tableSettings.densityRowsHeight}
            isBusy={isBusy}
            name='table-density'
            onChange={setDensity}
            title={translations.tableSettings.densityRows}
            value={density}
          />

          <DensitySection
            defaultLabel={toFollowsRowsLabel({
              defaultDensity: defaults.headerDensity,
              translations,
            })}
            describeHeight={translations.tableSettings.densityHeadersHeight}
            isBusy={isBusy}
            name='table-header-density'
            onChange={setHeaderDensity}
            title={translations.tableSettings.densityHeaders}
            value={headerDensity}
          />

          <TitleBarDensitySection isBusy={isBusy} />
        </>
      )}
    </SidePanelSectionMain>
  );
};
