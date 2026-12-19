import type { Translations } from '#ui/contexts/TranslationsContext';

import {
  MAX_TABLE_COUNT_DISTINCT_AGGREGATES,
  MAX_TABLE_GROUP_KEYS,
} from '../Table.constants';

type ResolveGroupingRefusalMessageArgs = {
  readonly refusal: keyof Translations['columnGroupingRefusals'];
  readonly translations: Translations['columnGroupingRefusals'];
};

export const resolveGroupingRefusalMessage = ({
  refusal,
  translations,
}: ResolveGroupingRefusalMessageArgs) => {
  switch (refusal) {
    case 'count-distinct-spent': {
      return translations[refusal](MAX_TABLE_COUNT_DISTINCT_AGGREGATES);
    }
    case 'key-cap-reached': {
      return translations[refusal](MAX_TABLE_GROUP_KEYS);
    }
    default: {
      return translations[refusal];
    }
  }
};
