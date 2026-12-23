import type { ActionFunctionArgs } from 'react-router';

import { redirect } from 'react-router';

import { applySearchParamUpdates } from './applySearchParamUpdates.util';
import { buildSetCookieHeaders } from './buildSetCookieHeaders.util';
import { isPersistableCookieEntry } from './isPersistableCookieEntry.util';
import { isSameOriginRequest } from './isSameOriginRequest.util';
import { parsePersistCookieEntries } from './parsePersistCookieEntries.util';

const refuse = (reason: string) => new Response(reason, { status: 400 });

const readFormData = async (request: Request) => {
  try {
    return await request.formData();
  } catch {
    return undefined;
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (!isSameOriginRequest(request)) {
    return new Response('Cross-origin request', { status: 403 });
  }

  const formData = await readFormData(request);
  const currentUrl = formData?.get('currentUrl');
  const entriesRaw = formData?.get('entries');

  if (typeof entriesRaw !== 'string' || typeof currentUrl !== 'string') {
    return refuse('Missing entries or currentUrl');
  }

  const entries = parsePersistCookieEntries(entriesRaw);

  if (entries === undefined) {
    return refuse('Malformed entries');
  }

  if (!entries.every(isPersistableCookieEntry)) {
    return refuse('Refused cookie entry');
  }

  const url = URL.parse(currentUrl, request.url);

  if (url?.origin !== new URL(request.url).origin) {
    return refuse('currentUrl is not on this origin');
  }

  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);

  const headers = buildSetCookieHeaders({
    entries: entries.map(({ key = '', value = '' }) => ({ key, value })),
    expiresAt,
  });

  const { changed, searchParams } = applySearchParamUpdates({
    searchParams: url.searchParams,
    updates: entries.map(({ searchParamKey, searchParamValue }) => ({
      key: searchParamKey,
      value: searchParamValue,
    })),
  });

  if (!changed) {
    return new Response(undefined, { headers, status: 204 });
  }

  url.search = searchParams.toString();
  return redirect(url.href, { headers });
};
