import type { NullPlacement, QuerySort } from './query-builder.types.ts';

export const toDefaultNullPlacement = (
  direction: QuerySort['direction'],
): NullPlacement => (direction === 'desc' ? 'first' : 'last');
