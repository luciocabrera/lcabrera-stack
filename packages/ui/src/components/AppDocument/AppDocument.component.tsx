import * as stylex from '@stylexjs/stylex';
import { useSyncExternalStore } from 'react';
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router';

import { DevStyleXInject } from '#ui/components/DevStyleXInject';
import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';
import { getDocumentCspNonce } from '#ui/utils/security';

import type { AppDocumentProps } from './AppDocument.types';

const unsubscribe = () => undefined;
const subscribeToNothing = () => unsubscribe;

export const AppDocument = ({
  children,
  customStylex,
  rootData,
  lang = rootData?.language ?? DEFAULT_LANGUAGE,
  stylexCssHref,
}: AppDocumentProps) => {
  const cspNonce = useSyncExternalStore(
    subscribeToNothing,
    () => getDocumentCspNonce() ?? rootData?.cspNonce,
    () => rootData?.cspNonce,
  );

  return (
    <html lang={lang} {...stylex.props(customStylex)}>
      <head>
        <meta charSet='utf-8' />
        <meta content='width=device-width, initial-scale=1' name='viewport' />
        {Boolean(cspNonce) && <meta nonce={cspNonce} property='csp-nonce' />}
        <Meta />
        <DevStyleXInject cssHref={stylexCssHref} />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration nonce={cspNonce} />
        <Scripts nonce={cspNonce} />
      </body>
    </html>
  );
};
