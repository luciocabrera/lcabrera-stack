import type { DataRouter } from 'react-router';

type RouterState = Pick<
  DataRouter['state'],
  'fetchers' | 'navigation' | 'revalidation'
>;

const isSubmission = (formMethod: string | undefined) =>
  formMethod !== undefined && formMethod !== 'GET';

const hasReloadingFetcher = (fetchers: RouterState['fetchers']) => {
  for (const { formMethod, state } of fetchers.values()) {
    if (state === 'loading' && isSubmission(formMethod)) {
      return true;
    }
  }

  return false;
};

export const isReloadPending = ({
  fetchers,
  navigation,
  revalidation,
}: RouterState) =>
  revalidation === 'loading' ||
  isSubmission(navigation.formMethod) ||
  hasReloadingFetcher(fetchers);
