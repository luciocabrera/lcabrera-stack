import { describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';

const sources = import.meta.glob<string>(
  [
    '/src/components/Form/FormFields/FormFieldGroup/FormFieldGroup.stylex.ts',
    '/src/components/Form/fields/formInput.stylex.ts',
    '/src/components/Tabs/TabsContent/TabsContent.stylex.ts',
    '/src/components/VirtualSelect/VirtualSelectTrigger/VirtualSelectTrigger.stylex.ts',
    '/src/design-system/tokens/commons.stylex.ts',
    '/src/design-system/tokens/filters.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const MODULES = Object.entries(sources).map(([path, source]) => ({
  path: path.replace('/src/', ''),
  source,
}));

describe('focus ring', () => {
  it('covers every module listed', () => {
    expect(MODULES).toHaveLength(6);
  });

  it.each(MODULES)(
    'is an outline in borderFocus in $path',
    async ({ path, source }) => {
      const rules = await compileStylexRules([{ path, source }]);

      expect(
        rules
          .filter(
            ({ property, pseudo }) =>
              property === 'outline' && pseudo === ':focus-visible',
          )
          .map(({ value }) => value),
      ).toContain(`2px solid ${colors.borderFocus}`);
    },
  );
});
