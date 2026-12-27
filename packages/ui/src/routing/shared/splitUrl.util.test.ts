import { describe, expect, it } from 'vite-plus/test';

import { splitUrl } from './splitUrl.util';

const split = (path: string) =>
  splitUrl({ searchParam: 'tab', url: new URL(path, 'https://example.com') });

describe('splitUrl', () => {
  it('separates the parameter from the pathname and the other parameters', () => {
    expect(split('/page?q=1&tab=b&page=2')).toStrictEqual({
      rest: '/page?q=1&page=2',
      tab: 'b',
    });
  });

  it('has an empty tab without the parameter', () => {
    expect(split('/page')).toStrictEqual({ rest: '/page?', tab: '' });
  });

  it('keeps every value of a repeated parameter', () => {
    expect(split('/page?tab=b&tab=c').tab).toBe('b&c');
  });

  it('leaves the hash out', () => {
    expect(split('/page?tab=b#notes')).toStrictEqual(split('/page?tab=b'));
  });

  it('does not change the URL it is given', () => {
    const url = new URL('https://example.com/page?tab=b');

    splitUrl({ searchParam: 'tab', url });

    expect(url.search).toBe('?tab=b');
  });
});
