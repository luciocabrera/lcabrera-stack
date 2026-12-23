const PATH_BASE = 'https://path.invalid';

const PRINTABLE_ASCII = /^[!-~]+$/u;

const isPathOnly = (currentUrl: string) =>
  currentUrl.startsWith('/') &&
  !currentUrl.startsWith('//') &&
  !currentUrl.includes('\\') &&
  PRINTABLE_ASCII.test(currentUrl);

export const parseCurrentPath = (currentUrl: string) => {
  if (!isPathOnly(currentUrl)) {
    return;
  }

  const url = new URL(currentUrl, PATH_BASE);

  return url.pathname.startsWith('//') ? undefined : url;
};
