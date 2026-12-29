import type { ActionFunctionArgs } from 'react-router';

import { redirect } from 'react-router';

import { PERSIST_COOKIE_REPLACE_FIELD } from '#ui/constants/globalSettings.constants';

import { applySearchParamUpdates } from './applySearchParamUpdates.util';
import { buildSetCookieHeaders } from './buildSetCookieHeaders.util';
import { isPersistableCookieEntry } from './isPersistableCookieEntry.util';
import { isSameOriginRequest } from './isSameOriginRequest.util';
import { isSecureRequest } from './isSecureRequest.util';
import { parseCurrentPath } from './parseCurrentPath.util';
import { parsePersistCookieEntries } from './parsePersistCookieEntries.util';

const ROUTER_REPLACE_HEADER = 'X-Remix-Replace';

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

  const url = parseCurrentPath(currentUrl);

  if (url === undefined) {
    return refuse('currentUrl is not a path');
  }

  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);

  const headers = buildSetCookieHeaders({
    entries: entries.map(({ key = '', value = '' }) => ({ key, value })),
    expiresAt,
    secure: isSecureRequest(request),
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

  if (formData?.has(PERSIST_COOKIE_REPLACE_FIELD)) {
    headers.set(ROUTER_REPLACE_HEADER, 'true');
  }

  url.search = searchParams.toString();
  // fallow-ignore-next-line security-sink -- false positive, case FP-0008: parseCurrentPath admits only a single-slash relative path
  return redirect(`${url.pathname}${url.search}`, { headers });
};
