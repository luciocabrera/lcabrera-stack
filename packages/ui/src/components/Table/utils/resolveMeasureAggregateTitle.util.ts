import type { Labels } from '#ui/contexts/LabelsContext';

type ResolveMeasureAggregateTitleArgs = {
  readonly isMeasure: boolean;
  readonly labels: Labels['table'];
  readonly target: 'clear' | 'function';
};

export const resolveMeasureAggregateTitle = ({
  isMeasure,
  labels,
  target,
}: ResolveMeasureAggregateTitleArgs) => {
  if (!isMeasure) return;

  return target === 'clear'
    ? labels.clearsWholeBand(labels.measureScope)
    : labels.wholeBand(labels.measureScope);
};
