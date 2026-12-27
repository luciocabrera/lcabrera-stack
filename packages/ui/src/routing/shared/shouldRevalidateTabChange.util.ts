import type { ShouldRevalidateFunctionArgs } from 'react-router';

type ShouldRevalidateTabChangeArgs = ShouldRevalidateFunctionArgs & {
  /** The `searchParam` of the `Tabs` on the route. */
  readonly searchParam: string;
};

type SplitUrlArgs = {
  readonly searchParam: string;
  readonly url: URL;
};

const splitUrl = ({ searchParam, url }: SplitUrlArgs) => {
  const otherParams = new URLSearchParams(url.searchParams);

  otherParams.delete(searchParam);

  return {
    rest: `${url.pathname}?${otherParams.toString()}${url.hash}`,
    tab: url.searchParams.getAll(searchParam).join('&'),
  };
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
