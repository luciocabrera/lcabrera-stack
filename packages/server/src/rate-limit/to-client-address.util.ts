/**
 * One visitor gets one spelling. An IPv6 visitor can use every address of a /64 block,
 * so the block is the answer. The two prefixes that only carry an IPv4 address are taken
 * off, because every IPv4 visitor behind one would otherwise share a single block.
 */

import { isIPv4, isIPv6 } from 'node:net';

import { toHexGroups } from './to-hex-groups.util.ts';
import { toIpv6Groups } from './to-ipv6-groups.util.ts';

const IPV6_GROUPS = 8;
const IPV4_PREFIXES = new Set(['0:0:0:0:0:ffff', '64:ff9b:0:0:0:0']);

export const toClientAddress = (entry: string) => {
  const trimmed = entry.trim();
  const withoutPort = /^(\[.*\]|[^:]*):\d{1,5}$/.exec(trimmed)?.[1] ?? trimmed;
  const host = /^\[(.*)\]$/.exec(withoutPort)?.[1] ?? withoutPort;
  if (isIPv4(host)) {
    return host;
  }
  if (!isIPv6(host)) {
    return;
  }

  const address = host.replace(/%.*/, '');
  const missing = IPV6_GROUPS - toIpv6Groups(address).length;
  const groups = toIpv6Groups(
    address.replace('::', () => `:${'0:'.repeat(missing)}`),
  );
  if (IPV4_PREFIXES.has(toHexGroups(groups.slice(0, 6)))) {
    return groups
      .slice(6)
      .flatMap((group) => [Math.floor(group / 256), group % 256])
      .join('.');
  }

  const block = toHexGroups(groups.slice(0, 4)).replace(/(?:^0|:0)+$/, '');

  return `${block}::/64`;
};
