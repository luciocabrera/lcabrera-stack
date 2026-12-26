import * as stylex from '@stylexjs/stylex';
import { useSyncExternalStore } from 'react';
import { Links, Meta, Scripts, ScrollRestoration } from 'react-router';

import { DevStyleXInject } from '#ui/components/DevStyleXInject';
import { NamedThemeProvider } from '#ui/contexts/ThemeContext/NamedThemeContext.provider';
import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';
import { getDocumentCspNonce } from '#ui/utils/security';

import type { AppDocumentProps } from './AppDocument.types';

import { ThemedHtml } from './ThemedHtml/ThemedHtml.component';

const unsubscribe = () => undefined;
const subscribeToNothing = () => unsubscribe;

export const AppDocument = ({
  children,
  customStylex,
  rootData,
  lang = rootData?.language ?? DEFAULT_LANGUAGE,
  stylexCssHref,
  themes,
}: AppDocumentProps) => {
  const cspNonce = useSyncExternalStore(
    subscribeToNothing,
    () => getDocumentCspNonce() ?? rootData?.cspNonce,
    () => rootData?.cspNonce,
  );

  const content = (
    <>
      <head>
        <meta charSet='utf-8' />
        <meta content='width=device-width, initial-scale=1' name='viewport' />
        {Boolean(cspNonce) && <meta nonce={cspNonce} property='csp-nonce' />}
        <Meta />
        <DevStyleXInject cssHref={stylexCssHref} />
        <Links />
      </head>
      <body>
        {themes === undefined ? (
          children
        ) : (
          <NamedThemeProvider
            appId={rootData?.appId}
            savedKey={rootData?.theme}
            themes={themes}
          >
            {children}
          </NamedThemeProvider>
        )}
        <ScrollRestoration nonce={cspNonce} />
        <Scripts nonce={cspNonce} />
      </body>
    </>
  );

  if (themes !== undefined) {
    return (
      <ThemedHtml
        customStylex={customStylex}
        lang={lang}
        savedKey={rootData?.theme}
        themes={themes}
      >
        {content}
      </ThemedHtml>
    );
  }

  return (
    <html lang={lang} {...stylex.props(customStylex)}>
      {content}
    </html>
  );
};
