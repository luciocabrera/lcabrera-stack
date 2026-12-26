import type {
  StyleXArray,
  StyleXStyles,
  Theme,
  VarGroup,
} from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import type { AppThemes } from '#ui/types/theme.types';

export type AppDocumentProps = {
  readonly children: ReactNode;
  /** Styles the `<html>` element, the document's scroll container, and takes a `stylex.createTheme` result next to the styles. */
  readonly customStylex?: StyleXArray<
    StyleXStyles | Theme<VarGroup<Record<never, never>>>
  >;
  /** BCP 47 tag for the document's `<html lang>`. Defaults to the root loader's `language`, then `en`. */
  readonly lang?: string;
  readonly rootData?: AppDocumentRootData;
  /** Omit it when a route `links` descriptor links the stylesheet with `precedence`; passing it renders a second `<link>`. */
  readonly stylexCssHref?: string;
  /** The `themes` of `RootComponent`. Puts the chosen theme on `<html>`, and lets a `ThemePicker` work anywhere in the page. */
  readonly themes?: AppThemes;
};

type AppDocumentRootData = {
  readonly appId?: string;
  readonly cspNonce?: string;
  readonly language?: string;
  readonly theme?: string;
};
