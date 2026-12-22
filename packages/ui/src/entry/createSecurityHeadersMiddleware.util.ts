import type { MiddlewareFunction } from 'react-router';

import { randomBytes } from 'node:crypto';

import type { CspDirectives } from '#ui/utils/security/security.types';

import { buildSecurityHeaders } from '#ui/utils/security/buildSecurityHeaders.util';
import { mergeCspDirectives } from '#ui/utils/security/mergeCspDirectives.util';
import {
  CSP_NONCE_BYTE_LENGTH,
  cspNonceContext,
} from '#ui/utils/security/security.constants';
import { serializeCspDirectives } from '#ui/utils/security/serializeCspDirectives.util';
import { withSecurityHeaders } from '#ui/utils/security/withSecurityHeaders.util';

type CreateSecurityHeadersMiddlewareArgs = {
  /** Replaces the sources of each directive it names; the request's nonce is still added to `script-src`. */
  readonly directives?: CspDirectives;
  /** Adds sources to each directive it names, after the defaults or the `directives` replacement. */
  readonly extendDirectives?: CspDirectives;
  /** Adds or replaces response headers other than the policy, by case-insensitive name. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Adds `'unsafe-inline'` to `style-src`, for a dev server that injects styles inline. Defaults to `false`. */
  readonly isDevelopment?: boolean;
};

export const createSecurityHeadersMiddleware = ({
  directives,
  extendDirectives,
  headers,
  isDevelopment,
}: CreateSecurityHeadersMiddlewareArgs = {}) => {
  const middleware: MiddlewareFunction<Response> = async (
    { context },
    next,
  ) => {
    const nonce = randomBytes(CSP_NONCE_BYTE_LENGTH).toString('base64');
    context.set(cspNonceContext, nonce);

    const response = await next();
    const policy = serializeCspDirectives(
      mergeCspDirectives({
        directives,
        extendDirectives,
        isDevelopment,
        nonce,
      }),
    );

    return new Response(response.body, {
      headers: withSecurityHeaders({
        headers: response.headers,
        securityHeaders: buildSecurityHeaders({ headers, policy }),
      }),
      status: response.status,
      statusText: response.statusText,
    });
  };

  return middleware;
};
