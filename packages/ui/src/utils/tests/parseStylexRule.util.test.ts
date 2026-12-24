import { describe, expect, it } from 'vite-plus/test';

import { parseStylexRule } from './parseStylexRule.util';

describe('parseStylexRule', () => {
  it('reads a class rule', () => {
    expect(parseStylexRule('.x1abc{color:red}')).toEqual({
      className: 'x1abc',
      condition: '',
      property: 'color',
      pseudo: '',
      value: 'red',
    });
  });

  it('reads a pseudo-class rule and keeps colons in the value', () => {
    expect(
      parseStylexRule('.x2def:focus-visible{outline:2px solid var(--x3)}'),
    ).toEqual({
      className: 'x2def',
      condition: '',
      property: 'outline',
      pseudo: ':focus-visible',
      value: '2px solid var(--x3)',
    });
    expect(parseStylexRule('.x4{background-image:url(a:b)}')?.value).toBe(
      'url(a:b)',
    );
  });

  it('reads a rule under an at-rule, with its condition, from a repeated class', () => {
    expect(
      parseStylexRule('@container (max-width: 60px){.x5gh.x5gh{display:none}}'),
    ).toEqual({
      className: 'x5gh',
      condition: '@container (max-width: 60px)',
      property: 'display',
      pseudo: '',
      value: 'none',
    });
  });

  it('joins the conditions of nested at-rules, outermost first', () => {
    expect(
      parseStylexRule(
        '@supports (animation-timeline: scroll()){@media (max-width: 767px){.x6ij.x6ij.x6ij{animation-name:x7-B}}}',
      ),
    ).toEqual({
      className: 'x6ij',
      condition:
        '@supports (animation-timeline: scroll()) @media (max-width: 767px)',
      property: 'animation-name',
      pseudo: '',
      value: 'x7-B',
    });
  });

  it.each([
    '@media (min-width: 1px){:root{--x1:red}}',
    '@supports (a: b){@media (min-width: 1px){.x1{color:red}}',
    '@supports (a: b){@media (min-width: 1px).x1{color:red}}',
    '@media (min-width: 1px){.x1{color:red}',
    '.x1{color:red',
    'x1{color:red}',
    '.x1',
    '.x1{}',
    ':root{--x1:red}',
  ])('skips %s', (css) => {
    expect(parseStylexRule(css)).toBeUndefined();
  });
});
