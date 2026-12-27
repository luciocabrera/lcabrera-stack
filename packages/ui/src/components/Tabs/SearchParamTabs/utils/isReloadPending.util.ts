import type { DataRouter } from 'react-router';

type RouterState = Pick<
  DataRouter['state'],
  'fetchers' | 'navigation' | 'revalidation'
>;

const isSubmission = (formMethod: string | undefined) =>
  formMethod !== undefined && formMethod !== 'GET';

export const isReloadPending = ({
  fetchers,
  navigation,
  revalidation,
}: RouterState) =>
  revalidation === 'loading' ||
  isSubmission(navigation.formMethod) ||
  fetchers
    .values()
    .some(
      ({ formMethod, state }) =>
        state === 'loading' && isSubmission(formMethod),
    );
