import { describe, expect, it } from 'vite-plus/test';

import { hasHtmlContentType } from './hasHtmlContentType.util';

const headersWith = (contentType?: string) =>
  new Headers(contentType === undefined ? {} : { 'Content-Type': contentType });

describe('hasHtmlContentType', () => {
  it.each([
    'text/html',
    'text/html; charset=utf-8',
    'text/html;charset=utf-8',
    'TEXT/HTML',
    ' text/html ;charset=utf-8',
  ])('is true for %j', (contentType) => {
    expect(hasHtmlContentType(headersWith(contentType))).toBe(true);
  });

  it.each([
    undefined,
    '',
    'application/json',
    'text/htmlx',
    'text/html-fragment; charset=utf-8',
    'xtext/html',
    'text/plain; text/html',
    'application/xhtml+xml',
  ])('is false for %j', (contentType) => {
    expect(hasHtmlContentType(headersWith(contentType))).toBe(false);
  });
});
