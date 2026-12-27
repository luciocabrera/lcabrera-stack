import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { splitUrl } from './splitUrl.util';

type ShouldRevalidateTabChangeArgs = ShouldRevalidateFunctionArgs & {
  /** The `searchParam` of the `Tabs` on the route. */
  readonly searchParam: string;
};

export const shouldRevalidateTabChange = ({
  currentUrl,
  defaultShouldRevalidate,
  formMethod,
  nextUrl,
  searchParam,
}: ShouldRevalidateTabChangeArgs) => {
  const current = splitUrl({ searchParam, url: currentUrl });
  const next = splitUrl({ searchParam, url: nextUrl });
  const isTabChangeOnly =
    formMethod === undefined &&
    current.tab !== next.tab &&
    current.rest === next.rest;

  return !isTabChangeOnly && defaultShouldRevalidate;
};
