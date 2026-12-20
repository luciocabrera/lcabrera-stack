import { describe, expect, it } from 'vite-plus/test';

import { toClientAddress } from './to-client-address.util.ts';

describe('toClientAddress', () => {
  it.each([
    { address: '203.0.113.7', entry: '203.0.113.7' },
    { address: '203.0.113.7', entry: ' \t203.0.113.7 ' },
    { address: '203.0.113.7', entry: '203.0.113.7:8' },
    { address: '203.0.113.7', entry: '203.0.113.7:54321' },
    { address: '203.0.113.7', entry: '::ffff:203.0.113.7' },
    { address: '203.0.113.7', entry: '::FFFF:cb00:7107' },
    { address: '203.0.113.7', entry: '0:0:0:0:0:ffff:cb00:7107' },
    {
      address: '203.0.113.7',
      entry: '0000:0000:0000:0000:0000:ffff:203.0.113.7',
    },
    { address: '203.0.113.7', entry: '[::ffff:203.0.113.7]:443' },
    { address: '203.0.113.7', entry: '::ffff:203.0.113.7%eth0' },
    { address: '203.0.113.7', entry: '64:ff9b::203.0.113.7' },
    { address: '198.51.100.9', entry: '[64:FF9B::c633:6409]:443' },
    { address: '64:ff9b:1::/64', entry: '64:ff9b:1::203.0.113.7' },
    { address: '64:ff9b::/64', entry: '64:ff9b::1:203.0.113.7' },
    { address: '2001:db8:a:b::/64', entry: '2001:db8:a:b::1' },
    {
      address: '2001:db8:a:b::/64',
      entry: '2001:0DB8:000A:000B:ffff:ffff:ffff:ffff',
    },
    { address: '2001:db8:a:b::/64', entry: '2001:db8:a:b:0:0:203.0.113.7' },
    { address: '2001:db8:a:b::/64', entry: '2001:db8:a:b:c:d:e::' },
    { address: '2001:db8:a:b::/64', entry: '[2001:db8:a:b::1]' },
    { address: '2001:db8:a:b::/64', entry: '[2001:db8:a:b::1]:443' },
    { address: '2001:db8:a:b::/64', entry: '[2001:db8:a:b::1]:54321' },
    { address: 'fe80::/64', entry: 'fe80::1%eth0' },
    { address: 'fe80::/64', entry: '[fe80::2%2]:443' },
    { address: '2001:db8::/64', entry: '2001:db8::1' },
    { address: '2001:0:0:b::/64', entry: '2001:0:0:b::1' },
    { address: '0:0:0:b::/64', entry: '0:0:0:b::1' },
    { address: '2001:db8:a:10::/64', entry: '2001:db8:a:10::1' },
    { address: '10::/64', entry: '10::1' },
    { address: '::/64', entry: '::1' },
    { address: '::/64', entry: '::' },
    { address: '::/64', entry: '::fffe:203.0.113.7' },
    { address: '1::/64', entry: '1::ffff:203.0.113.7' },
  ])('reads $entry as $address', ({ address, entry }) => {
    expect(toClientAddress(entry)).toBe(address);
  });

  it.each([
    '',
    ' ',
    'unknown',
    '_hidden',
    'localhost:80',
    '1.2.3',
    '1.2.3.256',
    '01.2.3.4',
    '1.2.3.4:',
    '1.2.3.4:123456',
    '1.2.3.4:80x',
    '1.2.3.4 5.6.7.8',
    '1.2.3.4%eth0',
    '[::1',
    '::1]',
    'x[::1]',
    '[::1]x',
    '[::1]:',
    '[::1]:123456',
    '1::2::3',
    '1:2:3:4:5:6:7',
    '2001:db8::g',
    '__proto__',
  ])('answers undefined for %j', (entry) => {
    expect(toClientAddress(entry)).toBeUndefined();
  });
});
