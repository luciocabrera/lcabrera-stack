import type { ReactNode } from 'react';

import type { DEFAULT_TRANSLATIONS } from './TranslationsContext.constants';

/** One language's texts. A text left out keeps the surrounding provider's, or English without one. */
export type TranslationOverrides = {
  readonly [Section in keyof Translations]?: Partial<Translations[Section]>;
};

/** Every text the package renders on its own, by section. */
export type Translations = {
  readonly [Section in keyof typeof DEFAULT_TRANSLATIONS]: Readonly<
    (typeof DEFAULT_TRANSLATIONS)[Section]
  >;
};

export type TranslationsProviderProps = {
  readonly children: ReactNode;
  /** BCP 47 tag for dates, numbers and text order. Left out, it stays what the surrounding tree uses. */
  readonly locale?: string;
  readonly translations?: TranslationOverrides;
};
