import { useId } from 'react';

import {
  SidePanelBody,
  SidePanelSection,
  SidePanelSectionMain,
} from '#ui/components/SidePanel';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { ChartChoiceSection } from '../ChartChoiceSection/ChartChoiceSection.component';
import { ChartToggleSection } from '../ChartToggleSection/ChartToggleSection.component';
import { useStageChartSettings } from '../contexts/actions';
import { useGetChartSettingsDraft } from '../contexts/selectors';
import { toChartChoicePatch } from '../utils/toChartChoicePatch.util';
import { toChartChoiceSections } from '../utils/toChartChoiceSections.util';
import { toChartToggles } from '../utils/toChartToggles.util';

export const ChartSettingsDrawerBody = () => {
  const translations = useTranslations();
  const draft = useGetChartSettingsDraft();
  const stageChartSettings = useStageChartSettings();
  const name = useId();

  return (
    <SidePanelBody>
      <SidePanelSection>
        <SidePanelSectionMain>
          {toChartChoiceSections({ settings: draft, translations }).map(
            ({ key, options, title, value }) => (
              <ChartChoiceSection
                key={key}
                name={`${name}-${key}`}
                onChange={(next) => {
                  stageChartSettings(toChartChoicePatch({ key, value: next }));
                }}
                options={options}
                title={title}
                value={value}
              />
            ),
          )}
          <ChartToggleSection
            title={translations.charts.show}
            toggles={toChartToggles({
              settings: draft,
              translations: translations.chartToggles,
            }).map((toggle) => ({
              ...toggle,
              onChange: (isChecked: boolean) => {
                stageChartSettings({ [toggle.key]: isChecked });
              },
            }))}
          />
        </SidePanelSectionMain>
      </SidePanelSection>
    </SidePanelBody>
  );
};
