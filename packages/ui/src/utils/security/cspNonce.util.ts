import type { RouterContextProvider } from 'react-router';

import { CSP_NONCE_HEADER_NAME, cspNonceContext } from './security.constants';

type GetRequestCspNonceArgs = {
  readonly context?: Readonly<RouterContextProvider>;
  readonly request: Request;
};

export const getRequestCspNonce = ({
  context,
  request,
}: GetRequestCspNonceArgs) =>
  context?.get(cspNonceContext) ||
  request.headers.get(CSP_NONCE_HEADER_NAME) ||
  undefined;
