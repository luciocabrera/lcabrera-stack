import { describe, expect, it } from 'vite-plus/test';

import { toIpv6Groups } from './to-ipv6-groups.util.ts';

describe('toIpv6Groups', () => {
  it.each([
    {
      address: '2001:db8:a:b:c:d:e:f',
      groups: [8193, 3512, 10, 11, 12, 13, 14, 15],
    },
    { address: '2001:0DB8:000A::', groups: [8193, 3512, 10] },
    { address: 'ffff:203.0.113.7', groups: [65_535, 51_968, 28_935] },
    { address: '255.255.0.1', groups: [65_535, 1] },
    { address: '::', groups: [] },
  ])('reads the groups written in $address', ({ address, groups }) => {
    expect(toIpv6Groups(address)).toStrictEqual(groups);
  });
});
