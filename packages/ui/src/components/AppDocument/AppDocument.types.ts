import type { ReactNode } from 'react';

export type AppDocumentProps = {
  readonly children: ReactNode;
  readonly rootData?: AppDocumentRootData;
  /** @deprecated Link the app stylesheet from a route `links` descriptor with `precedence`; this renders a second `<link>`. */
  readonly stylexCssHref?: string;
};

type AppDocumentRootData = {
  readonly cspNonce?: string;
};
