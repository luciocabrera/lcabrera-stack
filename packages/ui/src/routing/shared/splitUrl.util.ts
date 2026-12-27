type SplitUrlArgs = {
  readonly searchParam: string;
  readonly url: URL;
};

export const splitUrl = ({ searchParam, url }: SplitUrlArgs) => {
  const otherParams = new URLSearchParams(url.searchParams);

  otherParams.delete(searchParam);

  return {
    rest: `${url.pathname}?${otherParams.toString()}`,
    tab: url.searchParams.getAll(searchParam).join('&'),
  };
};
