import { hasHtmlContentType } from './hasHtmlContentType.util';

type WithSecurityHeadersArgs = {
  readonly headers: Headers;
  readonly securityHeaders: Headers;
};

export const withSecurityHeaders = ({
  headers,
  securityHeaders,
}: WithSecurityHeadersArgs) => {
  const merged = new Headers(headers);

  for (const [name, value] of securityHeaders) {
    if (!merged.has(name)) merged.set(name, value);
  }
  if (hasHtmlContentType(merged)) {
    merged.set('Cache-Control', 'no-store');
  }

  return merged;
};
