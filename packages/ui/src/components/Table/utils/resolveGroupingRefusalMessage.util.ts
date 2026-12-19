import type { Labels } from '#ui/contexts/LabelsContext';

import {
  MAX_TABLE_COUNT_DISTINCT_AGGREGATES,
  MAX_TABLE_GROUP_KEYS,
} from '../Table.constants';

type ResolveGroupingRefusalMessageArgs = {
  readonly labels: Labels['columnGroupingRefusals'];
  readonly refusal: keyof Labels['columnGroupingRefusals'];
};

export const resolveGroupingRefusalMessage = ({
  labels,
  refusal,
}: ResolveGroupingRefusalMessageArgs) => {
  switch (refusal) {
    case 'count-distinct-spent': {
      return labels[refusal](MAX_TABLE_COUNT_DISTINCT_AGGREGATES);
    }
    case 'key-cap-reached': {
      return labels[refusal](MAX_TABLE_GROUP_KEYS);
    }
    default: {
      return labels[refusal];
    }
  }
};
