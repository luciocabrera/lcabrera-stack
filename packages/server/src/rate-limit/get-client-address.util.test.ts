import { describe, expect, it } from 'vite-plus/test';

import { getClientAddress } from './get-client-address.util.ts';

const VISITOR = '203.0.113.7';
const PROXY = '10.0.0.1';

describe('getClientAddress', () => {
  it.each([
    '',
    '1.1.1.1',
    '1.1.1.1, 2.2.2.2, 3.3.3.3',
    ',,,',
    'unknown',
    '[::1]:80, "',
    `${'9.9.9.9,'.repeat(100_000)}9.9.9.9`,
    'x'.repeat(1_000_000),
  ])('never lets a forged header change the answer (%#)', (forged) => {
    expect(
      getClientAddress({
        forwardedFor: `${forged}, ${VISITOR}`,
        trustedProxies: 1,
      }),
    ).toBe(VISITOR);
    expect(
      getClientAddress({
        forwardedFor: `${forged},${VISITOR} , ${PROXY}`,
        trustedProxies: 2,
      }),
    ).toBe(VISITOR);
  });

  it('answers undefined, never the leftmost entry, with too few entries', () => {
    expect(
      getClientAddress({ forwardedFor: '1.1.1.1', trustedProxies: 2 }),
    ).toBeUndefined();
    expect(
      getClientAddress({ forwardedFor: '1.1.1.1, 2.2.2.2', trustedProxies: 3 }),
    ).toBeUndefined();
  });

  it.each([
    { case: 'empty', forwardedFor: `1.1.1.1, , ${PROXY}` },
    { case: 'not an address', forwardedFor: `1.1.1.1, unknown, ${PROXY}` },
  ])(
    'answers undefined when the trusted entry is $case',
    ({ forwardedFor }) => {
      expect(
        getClientAddress({ forwardedFor, trustedProxies: 2 }),
      ).toBeUndefined();
    },
  );

  it.each([undefined, new Headers().get('x-forwarded-for'), ''])(
    'answers undefined without a header (%j)',
    (forwardedFor) => {
      expect(
        getClientAddress({ forwardedFor, trustedProxies: 1 }),
      ).toBeUndefined();
    },
  );

  it('answers the same for two addresses of one IPv6 block', () => {
    const answers = ['2001:db8:1:2::1', '2001:DB8:1:2:aaaa:bbbb:cccc:dddd'].map(
      (forwardedFor) => getClientAddress({ forwardedFor, trustedProxies: 1 }),
    );

    expect(answers).toEqual(['2001:db8:1:2::/64', '2001:db8:1:2::/64']);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'throws for %s trusted proxies',
    (trustedProxies) => {
      expect(() =>
        getClientAddress({ forwardedFor: VISITOR, trustedProxies }),
      ).toThrow('trustedProxies must be a whole number');
    },
  );
});
