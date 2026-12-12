import type { ReactNode } from 'react';

export type AppDocumentProps = {
  readonly children: ReactNode;
  readonly rootData?: AppDocumentRootData;
  /** Omit it when a route `links` descriptor links the stylesheet with `precedence`; passing it renders a second `<link>`. */
  readonly stylexCssHref?: string;
};

type AppDocumentRootData = {
  readonly cspNonce?: string;
};
