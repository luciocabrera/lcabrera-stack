import { useFetcher, useLocation } from 'react-router';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import {
  PERSIST_COOKIE_ACTION,
  PERSIST_COOKIE_REVALIDATE_FIELD,
} from '#ui/constants/globalSettings.constants';
import { createCookieSaves } from '#ui/utils/cookieSaves/createCookieSaves.service';

type UsePersistCookieActionArgs = {
  readonly fetcherKey: string;
  readonly shouldRevalidate?: boolean;
};

const cookieSaves = createCookieSaves({
  readPage: () => globalThis.location.pathname,
});

export const usePersistCookieAction = ({
  fetcherKey,
  shouldRevalidate = false,
}: UsePersistCookieActionArgs) => {
  const fetcher = useFetcher({ key: fetcherKey });
  const location = useLocation();

  return (entries: readonly PersistCookieEntry[]) => {
    cookieSaves.save({
      entries,
      send: async (request) => {
        const search = request.isRepeat
          ? globalThis.location.search
          : location.search;

        await fetcher.submit(
          {
            currentUrl: `${location.pathname}${search}`,
            entries: JSON.stringify(request.entries),
            ...(request.shouldRevalidate && {
              [PERSIST_COOKIE_REVALIDATE_FIELD]: 'true',
            }),
          },
          { action: PERSIST_COOKIE_ACTION, method: 'POST' },
        );
      },
      shouldRevalidate,
    });
  };
};
