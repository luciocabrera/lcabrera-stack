import { readFirstHeaderValue } from './readFirstHeaderValue.util';

export const isSecureRequest = ({ headers, url }: Request) =>
  new URL(url).protocol === 'https:' ||
  readFirstHeaderValue({
    headers,
    name: 'X-Forwarded-Proto',
  })?.toLowerCase() === 'https';
