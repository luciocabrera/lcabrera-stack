import { describe, expect, it } from 'vite-plus/test';

import { getNewTabAttributes } from './getNewTabAttributes.util';

describe('getNewTabAttributes', () => {
  it('opens a new tab without giving it the opener or the referrer', () => {
    expect(
      getNewTabAttributes({
        opensInNewTab: true,
        rel: undefined,
        target: undefined,
      }),
    ).toStrictEqual({ rel: 'noopener noreferrer', target: '_blank' });
  });

  it('keeps the caller target and adds the caller rel to the defaults', () => {
    expect(
      getNewTabAttributes({
        opensInNewTab: true,
        rel: 'external',
        target: 'docs',
      }),
    ).toStrictEqual({ rel: 'noopener noreferrer external', target: 'docs' });
  });

  it('adds nothing when the link stays in this tab', () => {
    expect(
      getNewTabAttributes({
        opensInNewTab: false,
        rel: undefined,
        target: undefined,
      }),
    ).toStrictEqual({ rel: undefined, target: undefined });
    expect(
      getNewTabAttributes({ opensInNewTab: false, rel: 'me', target: '_self' }),
    ).toStrictEqual({ rel: 'me', target: '_self' });
  });
});
