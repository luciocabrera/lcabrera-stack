import type { Translations } from '#ui/contexts/TranslationsContext';

import { TABLE_DENSITY_LEVELS } from '#ui/components/Table/Table.constants';

import type {
  ChartChoiceKey,
  ChartChoiceOption,
  ChartSettingsValues,
} from '../ChartSettings.types';

import {
  CHART_AXIS_LABEL_STEPS,
  CHART_POINTS_MODES,
  CHART_TICK_COUNTS,
} from '../ChartSettings.constants';
import { toChartChoiceOptions } from './toChartChoiceOptions.util';

type Candidate = {
  readonly key: ChartChoiceKey;
  readonly options: readonly ChartChoiceOption[];
  readonly value: string | undefined;
};

type ToChartChoiceSectionsArgs = {
  readonly settings: ChartSettingsValues;
  readonly translations: Pick<
    Translations,
    | 'chartAxisLabelSteps'
    | 'chartChoices'
    | 'chartPoints'
    | 'chartTickCounts'
    | 'densities'
  >;
};

export const toChartChoiceSections = ({
  settings: { axisLabelStep, density, points, tickCount },
  translations,
}: ToChartChoiceSectionsArgs) => {
  const candidates: readonly Candidate[] = [
    {
      key: 'density',
      options: toChartChoiceOptions({
        translations: translations.densities,
        values: TABLE_DENSITY_LEVELS,
      }),
      value: density,
    },
    {
      key: 'points',
      options: toChartChoiceOptions({
        translations: translations.chartPoints,
        values: CHART_POINTS_MODES,
      }),
      value: points,
    },
    {
      key: 'axisLabelStep',
      options: toChartChoiceOptions({
        translations: translations.chartAxisLabelSteps,
        values: CHART_AXIS_LABEL_STEPS,
      }),
      value: axisLabelStep?.toString(),
    },
    {
      key: 'tickCount',
      options: toChartChoiceOptions({
        translations: translations.chartTickCounts,
        values: CHART_TICK_COUNTS,
      }),
      value: tickCount?.toString(),
    },
  ];

  return candidates
    .filter(
      (candidate): candidate is Candidate & { readonly value: string } =>
        candidate.value !== undefined,
    )
    .map((candidate) => ({
      ...candidate,
      title: translations.chartChoices[candidate.key],
    }));
};
