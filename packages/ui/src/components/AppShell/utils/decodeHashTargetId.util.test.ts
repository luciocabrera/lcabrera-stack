import { describe, expect, it } from 'vite-plus/test';

import { decodeHashTargetId } from './decodeHashTargetId.util';

describe('decodeHashTargetId', () => {
  it('returns the id a hash names', () => {
    expect(decodeHashTargetId('#totals')).toBe('totals');
  });

  it('decodes a percent-encoded id', () => {
    expect(decodeHashTargetId('#line%20items')).toBe('line items');
  });

  it.each(['', '#'])('returns undefined for the empty hash %j', (hash) => {
    expect(decodeHashTargetId(hash)).toBeUndefined();
  });

  it('returns undefined for a hash that does not decode', () => {
    expect(decodeHashTargetId('#%E0%A4%A')).toBeUndefined();
  });
});
