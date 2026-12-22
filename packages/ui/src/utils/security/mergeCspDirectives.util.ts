import type { CspDirectives } from './security.types';

import { appendCspSources } from './appendCspSources.util';
import { DEFAULT_CSP_DIRECTIVES } from './security.constants';

type MergeCspDirectivesArgs = {
  readonly directives?: CspDirectives;
  readonly extendDirectives?: CspDirectives;
  readonly isDevelopment?: boolean;
  readonly nonce: string;
};

export const mergeCspDirectives = ({
  directives,
  extendDirectives,
  isDevelopment,
  nonce,
}: MergeCspDirectivesArgs) =>
  appendCspSources({
    additions: {
      'script-src': [`'nonce-${nonce}'`],
      ...(isDevelopment && { 'style-src': ["'unsafe-inline'"] }),
    },
    directives: appendCspSources({
      additions: { ...extendDirectives },
      directives: {
        ...Object.fromEntries(DEFAULT_CSP_DIRECTIVES),
        ...directives,
      },
    }),
  });
