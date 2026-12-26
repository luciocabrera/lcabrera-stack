import * as stylex from '@stylexjs/stylex';

import { colorSchemes } from '#ui/components/AppBackground/AppBackground.stylex';
import { useChosenTheme } from '#ui/contexts/ThemeContext/useChosenTheme.hook';
import { documentColors } from '#ui/design-system/tokens/documentColors.stylex';

import type { ThemedHtmlProps } from './ThemedHtml.types';

export const ThemedHtml = ({
  children,
  customStylex,
  lang,
  savedKey,
  themes,
}: ThemedHtmlProps) => {
  const { preference, styles } = useChosenTheme({ savedKey, themes });

  return (
    <html
      lang={lang}
      {...stylex.props(
        customStylex,
        colorSchemes[preference],
        preference !== 'system' && documentColors[preference],
        styles,
      )}
    >
      {children}
    </html>
  );
};
