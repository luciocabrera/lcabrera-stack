import type { DataRouter, Fetcher, Navigation } from 'react-router';

import { hasReloadingFetcher } from './hasReloadingFetcher.util';
import { isSubmission } from './isSubmission.util';

type IsReloadPendingArgs = Pick<DataRouter['state'], 'revalidation'> & {
  readonly fetchers: ReadonlyMap<string, Pick<Fetcher, 'formMethod' | 'state'>>;
  readonly navigation: Pick<Navigation, 'formMethod'>;
};

export const isReloadPending = ({
  fetchers,
  navigation,
  revalidation,
}: IsReloadPendingArgs) =>
  revalidation === 'loading' ||
  isSubmission(navigation.formMethod) ||
  hasReloadingFetcher(fetchers);
