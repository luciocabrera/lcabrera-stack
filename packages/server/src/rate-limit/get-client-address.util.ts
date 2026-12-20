/**
 * Every proxy appends the address it was called from, so only the entries on the right
 * were written by the proxies in front. What is further left is the visitor's own text
 * and is never read, not even when an entry is empty or the header is too short.
 */

import { assertWholeNumber } from './assert-whole-number.util.ts';
import { toClientAddress } from './to-client-address.util.ts';

type GetClientAddressArgs = {
  /** The `X-Forwarded-For` header as received; several lines joined by commas. */
  readonly forwardedFor: null | string | undefined;
  /** How many of your own proxies append to the header. A wrong number is unsafe. */
  readonly trustedProxies: number;
};

export const getClientAddress = ({
  forwardedFor,
  trustedProxies,
}: GetClientAddressArgs) => {
  assertWholeNumber({ name: 'trustedProxies', value: trustedProxies });

  const entry = forwardedFor?.split(',').at(-trustedProxies);
  return entry === undefined ? undefined : toClientAddress(entry);
};
