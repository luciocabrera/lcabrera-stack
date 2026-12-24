import { readFirstHeaderValue } from './readFirstHeaderValue.util';

const readServerHosts = ({ headers, url }: Request) => [
  new URL(url).host,
  headers.get('Host'),
  readFirstHeaderValue({ headers, name: 'X-Forwarded-Host' }),
];

const isOriginOnServerHost = (request: Request) => {
  const origin = request.headers.get('Origin');

  if (origin === null) {
    return true;
  }

  const originHost = URL.parse(origin)?.host;

  return (
    typeof originHost === 'string' &&
    originHost !== '' &&
    readServerHosts(request).includes(originHost)
  );
};

export const isSameOriginRequest = (request: Request) => {
  const fetchSite = request.headers.get('Sec-Fetch-Site');

  return fetchSite === null
    ? isOriginOnServerHost(request)
    : fetchSite === 'same-origin';
};
