import type { Translations } from '#ui/contexts/TranslationsContext';

type ResolveMeasureAggregateTitleArgs = {
  readonly isMeasure: boolean;
  readonly target: 'clear' | 'function';
  readonly translations: Translations['table'];
};

export const resolveMeasureAggregateTitle = ({
  isMeasure,
  target,
  translations,
}: ResolveMeasureAggregateTitleArgs) => {
  if (!isMeasure) return;

  return target === 'clear'
    ? translations.clearsWholeBand(translations.measureScope)
    : translations.wholeBand(translations.measureScope);
};
