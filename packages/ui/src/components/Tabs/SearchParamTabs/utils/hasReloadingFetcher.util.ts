import type { Fetcher } from 'react-router';

import { isSubmission } from './isSubmission.util';

type FetcherStatus = Pick<Fetcher, 'formMethod' | 'state'>;

export const hasReloadingFetcher = (
  fetchers: ReadonlyMap<string, FetcherStatus>,
) => {
  for (const { formMethod, state } of fetchers.values()) {
    if (state === 'loading' && isSubmission(formMethod)) {
      return true;
    }
  }

  return false;
};
