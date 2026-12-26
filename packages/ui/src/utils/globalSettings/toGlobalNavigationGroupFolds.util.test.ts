import { describe, expect, it } from 'vite-plus/test';

import { toGlobalNavigationGroupFolds } from './toGlobalNavigationGroupFolds.util';

describe('toGlobalNavigationGroupFolds', () => {
  it.each([[undefined], ['collapsed'], [1], [['collapsed']]])(
    'returns undefined for %j',
    (value) => {
      expect(toGlobalNavigationGroupFolds(value)).toBeUndefined();
    },
  );

  it('keeps each valid fold and drops the others', () => {
    expect(
      toGlobalNavigationGroupFolds({
        admin: 'collapsed',
        content: 'expanded',
        daily: true,
        other: 'folded',
      }),
    ).toEqual({ admin: 'collapsed', content: 'expanded' });
  });
});
