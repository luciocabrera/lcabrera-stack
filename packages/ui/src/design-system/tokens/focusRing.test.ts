import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { styles as groupStyles } from '#ui/components/Form/FormFields/FormFieldGroup/FormFieldGroup.stylex';
import { styles as tabsContentStyles } from '#ui/components/Tabs/TabsContent/TabsContent.stylex';
import { styles as triggerStyles } from '#ui/components/VirtualSelect/VirtualSelectTrigger/VirtualSelectTrigger.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { baseInteractiveStyles } from '#ui/design-system/tokens/commons.stylex';
import { filterBaseStyles } from '#ui/design-system/tokens/filters.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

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

const rules = await compileStylexRules(
  Object.entries(sources).map(([path, source]) => ({
    path: path.replace('/src/', ''),
    source,
  })),
);

describe('focus ring', () => {
  it.each([
    { name: 'a button or a link', style: baseInteractiveStyles.element },
    { name: 'a form input', style: formInputStyles.input },
    { name: 'a form section header', style: groupStyles.headerButton },
    { name: 'a select trigger', style: triggerStyles.trigger },
    { name: 'a tab panel', style: tabsContentStyles.tabPanel },
    { name: 'a table filter input', style: filterBaseStyles.input },
  ])('is an outline in borderFocus on $name', ({ style }) => {
    expect(
      readStylexDeclaration({
        className: stylex.props(style).className,
        property: 'outline',
        pseudo: ':focus-visible',
        rules,
      }),
    ).toBe(`2px solid ${colors.borderFocus}`);
  });
});
