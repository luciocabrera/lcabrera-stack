import { isIPv4 } from 'node:net';

export const toIpv6Groups = (address: string) =>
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
