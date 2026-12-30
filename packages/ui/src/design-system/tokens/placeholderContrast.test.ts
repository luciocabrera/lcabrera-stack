import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { filterBaseStyles } from '#ui/design-system/tokens/filters.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { getThemeTokenContrast } from '#ui/utils/tests/getThemeTokenContrast.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';
import { PAGE_BACKGROUNDS } from '#ui/utils/tests/tests.constants';

type ReadArgs = {
  readonly property: string;
  readonly pseudo?: string;
};

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Form/fields/formInput.stylex.ts',
    '/src/design-system/tokens/filters.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const RULES = await compileStylexRules(
  Object.entries(SOURCES).map(([path, source]) => ({
    path: path.replace(/^\/src\//u, ''),
    source,
  })),
);

const PLACEHOLDER = '::placeholder';

const CASES = [
  { input: 'form input', style: formInputStyles.input },
  { input: 'filter input', style: filterBaseStyles.input },
].flatMap(({ input, style }) =>
  (['light', 'dark'] as const).map((theme) => ({ input, style, theme })),
);

describe.each(CASES)(
  'the placeholder of a $input in the $theme theme',
  ({ style, theme }) => {
    const { className } = stylex.props(style);
    const read = ({ property, pseudo }: ReadArgs) =>
      readStylexDeclaration({ className, property, pseudo, rules: RULES }) ??
      '';
    const measure = (foreground: string) =>
      PAGE_BACKGROUNDS.map((surface) =>
        getThemeTokenContrast({
          background: read({ property: 'background-color' }),
          foreground,
          surface,
          theme,
        }),
      );

    it('meets WCAG AA on every page background', () => {
      const ratios = measure(read({ property: 'color', pseudo: PLACEHOLDER }));

      expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
      expect(read({ property: 'opacity', pseudo: PLACEHOLDER })).toBe('1');
    });

    it('is fainter than typed text', () => {
      const placeholder = measure(
        read({ property: 'color', pseudo: PLACEHOLDER }),
      );
      const typed = measure(read({ property: 'color' }));

      expect(Math.max(...placeholder)).toBeLessThan(Math.min(...typed));
    });
  },
);
