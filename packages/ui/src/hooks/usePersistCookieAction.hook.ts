import { useFetcher, useLocation } from 'react-router';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import {
  PERSIST_COOKIE_ACTION,
  PERSIST_COOKIE_REVALIDATE_FIELD,
} from '#ui/constants/globalSettings.constants';

type UsePersistCookieActionArgs = {
  readonly fetcherKey: string;
  readonly shouldRevalidate?: boolean;
};

export const usePersistCookieAction = ({
  fetcherKey,
  shouldRevalidate = false,
}: UsePersistCookieActionArgs) => {
  const fetcher = useFetcher({ key: fetcherKey });
  const location = useLocation();

  return (entries: readonly PersistCookieEntry[]) => {
    const currentUrl = `${location.pathname}${location.search}`;

    void fetcher.submit(
      {
        currentUrl,
        entries: JSON.stringify(entries),
        ...(shouldRevalidate && { [PERSIST_COOKIE_REVALIDATE_FIELD]: 'true' }),
      },
      { action: PERSIST_COOKIE_ACTION, method: 'POST' },
    );
  };
};
