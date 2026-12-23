import { describe, expect, it } from 'vite-plus/test';

import { parseClassRule } from './parseClassRule.util';

const CONDITION = '@container (max-width: 60px)';

describe('parseClassRule', () => {
  it('reads a class rule and carries the condition it is given', () => {
    expect(
      parseClassRule({ condition: CONDITION, css: '.x1abc{color:red}' }),
    ).toEqual({
      className: 'x1abc',
      condition: CONDITION,
      property: 'color',
      pseudo: '',
      value: 'red',
    });
  });

  it('reads the class once from a repeated-class selector', () => {
    expect(
      parseClassRule({ condition: '', css: '.x5gh.x5gh{display:none}' }),
    ).toEqual({
      className: 'x5gh',
      condition: '',
      property: 'display',
      pseudo: '',
      value: 'none',
    });
  });

  it('separates the pseudo-class from the class and keeps colons in the value', () => {
    expect(
      parseClassRule({
        condition: '',
        css: '.x2def:focus-visible{background-image:url(a:b)}',
      }),
    ).toEqual({
      className: 'x2def',
      condition: '',
      property: 'background-image',
      pseudo: ':focus-visible',
      value: 'url(a:b)',
    });
  });

  it.each([
    '.x1{.x2{color:red}}',
    '.x1 color:red',
    '.x1{color:red',
    'x1{color:red}',
    ':root{--x1:red}',
    '.x1{}',
  ])('skips %s', (css) => {
    expect(parseClassRule({ condition: '', css })).toBeUndefined();
  });
});
