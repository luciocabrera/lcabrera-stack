import { describe, expect, it } from 'vite-plus/test';

import { assertNoFailures } from './assert-no-failures.util.ts';

describe('assertNoFailures', () => {
  it('passes with no failure', () => {
    expect(() =>
      assertNoFailures({ failures: [], title: 'Broken:' }),
    ).not.toThrow();
  });

  it('throws one error that lists every failure under the title', () => {
    expect(() =>
      assertNoFailures({ failures: ['first', 'second'], title: 'Broken:' }),
    ).toThrow(new Error('Broken:\n- first\n- second'));
  });

  it('throws for a single failure', () => {
    expect(() =>
      assertNoFailures({ failures: ['only'], title: 'Broken:' }),
    ).toThrow(new Error('Broken:\n- only'));
  });
});
