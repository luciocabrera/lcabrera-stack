import { useFetcher, useLocation } from 'react-router';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import {
  PERSIST_COOKIE_ACTION,
  PERSIST_COOKIE_REVALIDATE_FIELD,
} from '#ui/constants/globalSettings.constants';
import { createCookieSaves } from '#ui/utils/cookieSaves/createCookieSaves.util';

type UsePersistCookieActionArgs = {
  readonly fetcherKey: string;
  readonly shouldRevalidate?: boolean;
};

const cookieSaves = createCookieSaves();

export const usePersistCookieAction = ({
  fetcherKey,
  shouldRevalidate = false,
}: UsePersistCookieActionArgs) => {
  const fetcher = useFetcher({ key: fetcherKey });
  const location = useLocation();

  return (entries: readonly PersistCookieEntry[]) => {
    const currentUrl = `${location.pathname}${location.search}`;

    cookieSaves.save({
      entries,
      send: async (sentEntries) => {
        await fetcher.submit(
          {
            currentUrl,
            entries: JSON.stringify(sentEntries),
            ...(shouldRevalidate && {
              [PERSIST_COOKIE_REVALIDATE_FIELD]: 'true',
            }),
          },
          { action: PERSIST_COOKIE_ACTION, method: 'POST' },
        );
      },
    });
  };
};
