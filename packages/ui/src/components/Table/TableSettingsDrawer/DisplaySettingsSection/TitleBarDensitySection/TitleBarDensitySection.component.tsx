import { use } from 'react';

import { TableDensityContext } from '#ui/components/Table/contexts/TableConfig/TableDensityContext.context';
import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { TitleBarDensitySectionProps } from './TitleBarDensitySection.types';

import { useSetTitleDensity } from '../../TableDrawerContext/actions';
import { useGetTitleDensity } from '../../TableDrawerContext/selectors';
import { DensitySection } from '../DensitySection/DensitySection.component';
import { toFollowsRowsLabel } from '../utils/toFollowsRowsLabel.util';

export const TitleBarDensitySection = ({
  isBusy = false,
}: TitleBarDensitySectionProps) => {
  const translations = useTranslations();
  const defaults = use(TableDensityContext);
  const { features } = use(TablePresentationContext);
  const titleDensity = useGetTitleDensity();
  const setTitleDensity = useSetTitleDensity();

  if (!features.toolbar) return;

  return (
    <DensitySection
      defaultLabel={toFollowsRowsLabel({
        defaultDensity: defaults.titleDensity,
        translations,
      })}
      isBusy={isBusy}
      name='table-title-density'
      onChange={setTitleDensity}
      title={translations.tableSettings.densityTitle}
      value={titleDensity}
    />
  );
};
