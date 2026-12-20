import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { getThemeTokenContrast } from '#ui/utils/tests/getThemeTokenContrast.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { styles } from './MarkdownRenderer.stylex';

const SOURCES = import.meta.glob<string>('./MarkdownRenderer.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/MarkdownRenderer/MarkdownRenderer.stylex.ts',
    source: SOURCES['./MarkdownRenderer.stylex.ts'] ?? '',
  },
]);

describe('the MarkdownRenderer link colour', () => {
  it.each(['light', 'dark'] as const)(
    'keeps 4.5:1 on the page in the %s theme',
    (theme) => {
      const foreground = readStylexDeclaration({
        className: stylex.props(styles.link).className ?? '',
        property: 'color',
        rules,
      });

      expect(
        getThemeTokenContrast({
          background: colors.backgroundPrimary,
          foreground: foreground ?? '',
          theme,
        }),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );
});
