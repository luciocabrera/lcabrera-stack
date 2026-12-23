import { describe, expect, it } from 'vite-plus/test';

import { assertPattern } from './assert-pattern.util.ts';

describe('assertPattern', () => {
  it('accepts a value the pattern matches', () => {
    expect(() => {
      assertPattern({
        label: 'name',
        pattern: /^a+$/,
        rule: 'only a',
        value: 'aaa',
      });
    }).not.toThrow();
  });

  it('names the option, the rule and the value it refuses', () => {
    expect(() => {
      assertPattern({
        label: 'name',
        pattern: /^a+$/,
        rule: 'only a',
        value: 'a b',
      });
    }).toThrow(new TypeError('name must be only a; it is "a b".'));
  });
});
