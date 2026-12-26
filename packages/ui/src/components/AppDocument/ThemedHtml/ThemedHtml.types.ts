import type { ReactNode } from 'react';

import type { AppThemes } from '#ui/types/theme.types';

import type { AppDocumentProps } from '../AppDocument.types';

export type ThemedHtmlProps = Pick<
  AppDocumentProps,
  'customStylex' | 'lang'
> & {
  readonly children: ReactNode;
  readonly savedKey?: string;
  readonly themes: AppThemes;
};
