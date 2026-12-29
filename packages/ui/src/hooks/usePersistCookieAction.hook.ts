import { useFetcher, useLocation } from 'react-router';

import type { PersistCookieEntry } from '#ui/routing/actions/routing.types';

import {
  PERSIST_COOKIE_ACTION,
  PERSIST_COOKIE_REPLACE_FIELD,
  PERSIST_COOKIE_REVALIDATE_FIELD,
} from '#ui/constants/globalSettings.constants';
import { createCookieSaves } from '#ui/utils/cookieSaves/createCookieSaves.service';

type UsePersistCookieActionArgs = {
  readonly fetcherKey: string;
  readonly shouldReplace?: boolean;
  readonly shouldRevalidate?: boolean;
};

const cookieSaves = createCookieSaves({
  readPage: () => globalThis.location.pathname,
});

export const usePersistCookieAction = ({
  fetcherKey,
  shouldReplace = false,
  shouldRevalidate = false,
}: UsePersistCookieActionArgs) => {
  const fetcher = useFetcher({ key: fetcherKey });
  const location = useLocation();

  return (entries: readonly PersistCookieEntry[]) => {
    cookieSaves.save({
      entries,
      send: async (request) => {
        const isOnPage = globalThis.location.pathname.endsWith(
          location.pathname,
        );
        const search =
          isOnPage || request.isRepeat
            ? globalThis.location.search
            : location.search;

        await fetcher.submit(
          {
            currentUrl: `${location.pathname}${search}`,
            entries: JSON.stringify(request.entries),
            ...(shouldReplace && { [PERSIST_COOKIE_REPLACE_FIELD]: 'true' }),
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
