// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { getDocumentCspNonce } from './getDocumentCspNonce.util';

afterEach(() => {
  document.head.replaceChildren();
});

describe('getDocumentCspNonce', () => {
  it('reads the nonce of the first element that has one', () => {
    document.head.innerHTML =
      '<meta charset="utf-8"><script nonce="of-the-page"></script><link nonce="later">';

    expect(getDocumentCspNonce()).toBe('of-the-page');
  });

  it.each([
    { markup: '<meta charset="utf-8">', state: 'has no nonce' },
    { markup: '<script nonce=""></script>', state: 'has an empty nonce' },
  ])('returns undefined when the document $state', ({ markup }) => {
    document.head.innerHTML = markup;

    expect(getDocumentCspNonce()).toBeUndefined();
  });
});
