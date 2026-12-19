import type { Translations } from '#ui/contexts/TranslationsContext';

import type { ChartSettingsValues } from '../ChartSettings.types';

import { CHART_TOGGLE_KEYS } from '../ChartSettings.constants';

type ToChartTogglesArgs = {
  readonly settings: ChartSettingsValues;
  readonly translations: Translations['chartToggles'];
};

export const toChartToggles = ({
  settings,
  translations,
}: ToChartTogglesArgs) =>
  CHART_TOGGLE_KEYS.filter((key) => settings[key] !== undefined).map((key) => ({
    isChecked: settings[key] === true,
    key,
    label: translations[key],
  }));
