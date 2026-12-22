import { DEFAULT_SECURITY_HEADERS } from './security.constants';

type BuildSecurityHeadersArgs = {
  readonly headers?: Readonly<Record<string, string>>;
  readonly policy: string;
};

export const buildSecurityHeaders = ({
  headers = {},
  policy,
}: BuildSecurityHeadersArgs) => {
  const securityHeaders = new Headers(DEFAULT_SECURITY_HEADERS);

  for (const [name, value] of Object.entries(headers)) {
    securityHeaders.set(name, value);
  }
  securityHeaders.set('Content-Security-Policy', policy);

  return securityHeaders;
};
