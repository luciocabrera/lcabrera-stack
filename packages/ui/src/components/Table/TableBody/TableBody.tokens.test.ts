import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { styles } from './TableBody.stylex';

const SOURCES = import.meta.glob<string>('./TableBody.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/Table/TableBody/TableBody.stylex.ts',
    source: SOURCES['./TableBody.stylex.ts'] ?? '',
  },
]);

const { className } = stylex.props(styles.body(1600));

describe('table body grid', () => {
  it('packs its rows at the top instead of stretching them across its fixed height', () => {
    expect(
      readStylexDeclaration({ className, property: 'align-content', rules }),
    ).toBe('start');
  });

  it('is the fixed-height grid that alignment applies to', () => {
    expect(
      readStylexDeclaration({ className, property: 'display', rules }),
    ).toBe('grid');
  });
});
