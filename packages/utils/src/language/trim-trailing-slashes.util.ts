export const trimTrailingSlashes = (pathname: string) => {
  const segments = pathname.split('/');

  return segments
    .slice(0, segments.findLastIndex((segment) => segment !== '') + 1)
    .join('/');
};
