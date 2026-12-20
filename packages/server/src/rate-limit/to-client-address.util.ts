/**
 * One visitor gets one spelling. An IPv6 visitor can use every address of a /64 block,
 * so the block is the answer. The two prefixes that only carry an IPv4 address are taken
 * off, because every IPv4 visitor behind one would otherwise share a single block.
 */

import { isIPv4, isIPv6 } from 'node:net';

const IPV6_GROUPS = 8;
const IPV4_PREFIXES = new Set(['0:0:0:0:0:ffff', '64:ff9b:0:0:0:0']);

const toGroups = (address: string) =>
  address
    .split(':')
    .filter((group) => group !== '')
    .flatMap((group) => {
      if (!isIPv4(group)) {
        return [Number.parseInt(group, 16)];
      }
      const value = group
        .split('.')
        .reduce((sum, part) => sum * 256 + Number(part), 0);
      return [Math.floor(value / 65_536), value % 65_536];
    });

const toHex = (groups: readonly number[]) =>
  groups.map((group) => group.toString(16)).join(':');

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
  const missing = IPV6_GROUPS - toGroups(address).length;
  const groups = toGroups(
    address.replace('::', () => `:${'0:'.repeat(missing)}`),
  );
  if (IPV4_PREFIXES.has(toHex(groups.slice(0, 6)))) {
    return groups
      .slice(6)
      .flatMap((group) => [Math.floor(group / 256), group % 256])
      .join('.');
  }

  return `${toHex(groups.slice(0, 4))}::/64`;
};
