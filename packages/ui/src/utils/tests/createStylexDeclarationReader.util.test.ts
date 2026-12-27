// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { spacing } from '#ui/design-system/tokens/base.stylex';

import { compileStylexRules } from './compileStylexRules.util';
import { createStylexDeclarationReader } from './createStylexDeclarationReader.util';

const PATH = '/src/components/Probe/Probe.stylex.ts';

const SOURCE = `import * as stylex from '@stylexjs/stylex';
import { spacing } from '../../design-system/tokens/base.stylex';

export const styles = stylex.create({
  probe: {
    color: 'red',
    cursor: { default: 'auto', '@media print': 'none' },
    padding: spacing.xs,
  },
  sized: (height: string) => ({ height }),
});
`;

const rules = await compileStylexRules([
  { path: PATH.replace('/src/', ''), source: SOURCE },
]);

const read = await createStylexDeclarationReader({ [PATH]: SOURCE });

const classOf = (property: string) =>
  rules.find((rule) => rule.property === property)?.className ?? '';

const elementWith = (...properties: readonly string[]) => {
  const element = document.createElement('div');

  element.setAttribute(
    'class',
    properties.map((property) => classOf(property)).join(' '),
  );

  return element;
};

describe('createStylexDeclarationReader', () => {
  it('reads the value a rendered class sets for a property', () => {
    expect(read({ element: elementWith('color'), property: 'color' })).toBe(
      'red',
    );
  });

  it('reads the value a property has under a condition', () => {
    const element = document.createElement('div');

    element.setAttribute(
      'class',
      rules
        .filter((rule) => rule.property === 'cursor')
        .map((rule) => rule.className)
        .join(' '),
    );

    expect([
      read({ element, property: 'cursor' }),
      read({ condition: '@media print', element, property: 'cursor' }),
    ]).toStrictEqual(['auto', 'none']);
  });

  it('resolves a dynamic value from the custom property the element carries inline', () => {
    const element = elementWith('height');
    const name = /var\((--[\w-]+)\)/u.exec(
      rules.find((rule) => rule.property === 'height')?.value ?? '',
    )?.[1];

    element.style.setProperty(name ?? '', '3lh');

    expect(read({ element, property: 'height' })).toBe('3lh');
  });

  it('keeps a token reference the element does not set inline, compiled from the module path under src', () => {
    expect(read({ element: elementWith('padding'), property: 'padding' })).toBe(
      spacing.xs,
    );
  });

  it('reads nothing for a property no rendered class sets', () => {
    expect(
      read({ element: elementWith('color'), property: 'margin' }),
    ).toBeUndefined();
  });
});
