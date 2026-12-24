import { describe, expect, it } from 'vite-plus/test';

import { buildSetCookieHeaders } from './buildSetCookieHeaders.util';

const expiresAt = new Date('2027-07-12T10:00:00.000Z');

describe('buildSetCookieHeaders', () => {
  it('returns a Headers instance', () => {
    expect(
      buildSetCookieHeaders({ entries: [], expiresAt, secure: false }),
    ).toBeInstanceOf(Headers);
  });

  it('appends one Set-Cookie per entry with both key and value', () => {
    const headers = buildSetCookieHeaders({
      entries: [
        { key: 'theme', value: 'dark' },
        { key: 'lang', value: 'en' },
      ],
      expiresAt,
      secure: false,
    });

    const setCookie = headers.get('set-cookie') ?? '';
    expect(setCookie).toContain('theme=dark');
    expect(setCookie).toContain('lang=en');
  });

  it('passes the injected expiry through to each cookie', () => {
    const headers = buildSetCookieHeaders({
      entries: [{ key: 'theme', value: 'dark' }],
      expiresAt,
      secure: false,
    });

    expect(headers.get('set-cookie')).toContain(
      `expires=${expiresAt.toUTCString()}`,
    );
  });

  it('skips entries missing a key', () => {
    const headers = buildSetCookieHeaders({
      entries: [
        { key: '', value: 'orphan-value' },
        { key: 'kept', value: 'yes' },
      ],
      expiresAt,
      secure: false,
    });

    const setCookie = headers.get('set-cookie') ?? '';
    expect(setCookie).toContain('kept=yes');
    expect(setCookie).not.toContain('orphan-value');
  });

  it('expires the cookie of an entry with an empty value', () => {
    const headers = buildSetCookieHeaders({
      entries: [{ key: 'theme', value: '' }],
      expiresAt,
      secure: false,
    });

    expect(headers.get('set-cookie')).toContain(
      'theme=; expires=Thu, 01 Jan 1970 00:00:00 GMT',
    );
  });

  it('returns empty Set-Cookie when no entry qualifies', () => {
    const headers = buildSetCookieHeaders({
      entries: [{ key: '', value: '' }],
      expiresAt,
      secure: false,
    });

    expect(headers.get('set-cookie')).toBeNull();
  });

  it('marks every cookie Secure, deletions included, when secure is true', () => {
    const headers = buildSetCookieHeaders({
      entries: [
        { key: 'theme', value: 'dark' },
        { key: 'lang', value: '' },
      ],
      expiresAt,
      secure: true,
    });

    expect(headers.getSetCookie()).toStrictEqual([
      `theme=dark; expires=${expiresAt.toUTCString()}; path=/; SameSite=Lax; Secure`,
      'lang=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax; Secure',
    ]);
  });

  it.each([{ secure: false }, {}])(
    'marks no cookie Secure for %o',
    (secureArgs) => {
      const headers = buildSetCookieHeaders({
        entries: [
          { key: 'theme', value: 'dark' },
          { key: 'lang', value: '' },
        ],
        expiresAt,
        ...secureArgs,
      });

      expect(headers.getSetCookie()).toHaveLength(2);
      expect(headers.get('set-cookie')).not.toContain('Secure');
    },
  );
});
