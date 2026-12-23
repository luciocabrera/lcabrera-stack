const readServerHosts = ({ headers, url }: Request) =>
  [
    new URL(url).host,
    headers.get('Host'),
    headers.get('X-Forwarded-Host')?.split(',', 1)[0]?.trim(),
  ].filter((host) => typeof host === 'string' && host !== '');

const isOriginOnServerHost = (request: Request) => {
  const origin = request.headers.get('Origin');

  return (
    origin === null ||
    readServerHosts(request).includes(URL.parse(origin)?.host ?? '')
  );
};

export const isSameOriginRequest = (request: Request) => {
  const fetchSite = request.headers.get('Sec-Fetch-Site');

  return fetchSite === null
    ? isOriginOnServerHost(request)
    : fetchSite === 'same-origin';
};
