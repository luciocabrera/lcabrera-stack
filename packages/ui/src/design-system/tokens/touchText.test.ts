import type { StyleXStyles } from '@stylexjs/stylex';

import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { typography } from '#ui/design-system/tokens/base.stylex';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { filterBaseStyles } from '#ui/design-system/tokens/filters.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Form/fields/formInput.stylex.ts',
    '/src/design-system/tokens/{commons,filters}.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  Object.entries(SOURCES).map(([path, source]) => ({
    path: path.replace(/^\/src\//u, ''),
    source,
  })),
);

const overrideStyles = stylex.create({
  small: { fontSize: '13px' },
});

const readFontSizes = (style: StyleXStyles) => {
  const classNames = new Set(stylex.props(style).className?.split(' '));

  return Object.fromEntries(
    rules
      .filter(
        ({ className, property }) =>
          property === 'font-size' && classNames.has(className),
      )
      .map(({ condition, value }) => [
        condition === '' ? 'default' : condition,
        value,
      ]),
  );
};

const CASES: readonly {
  readonly fontSize: string;
  readonly name: string;
  readonly style: StyleXStyles;
}[] = [
  {
    fontSize: typography.fontSizeSm,
    name: 'a form field',
    style: formInputStyles.input,
  },
  {
    fontSize: typography.fontSizeSm,
    name: 'a filter or search input',
    style: filterBaseStyles.input,
  },
  {
    fontSize: typography.fontSizeXs,
    name: 'an embedded control',
    style: [formInputStyles.input, controlSizeVariants.embedded],
  },
  {
    fontSize: typography.fontSizeSm,
    name: 'a mini control',
    style: [formInputStyles.input, controlSizeVariants.mini],
  },
  {
    fontSize: typography.fontSizeSm,
    name: 'an sm control',
    style: [formInputStyles.input, controlSizeVariants.sm],
  },
  {
    fontSize: typography.fontSizeMd,
    name: 'an md control',
    style: [formInputStyles.input, controlSizeVariants.md],
  },
  {
    fontSize: typography.fontSizeLg,
    name: 'an lg control',
    style: [formInputStyles.input, controlSizeVariants.lg],
  },
];

describe('the text of a control on a touch screen', () => {
  it.each(CASES)(
    'is at least 16px in $name, and keeps its token elsewhere',
    ({ fontSize, style }) => {
      expect(readFontSizes(style)).toStrictEqual({
        '@media (pointer: coarse)': `max(16px,${fontSize})`,
        default: fontSize,
      });
    },
  );

  it('is the size a caller sets, on every screen', () => {
    expect(
      stylex.props(formInputStyles.input, overrideStyles.small).className,
    ).toBe(
      stylex.props(
        { ...formInputStyles.input, fontSize: undefined },
        overrideStyles.small,
      ).className,
    );
  });
});
