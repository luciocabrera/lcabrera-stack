import { describe, expect, it } from 'vite-plus/test';

import { getAgendaColumnKey } from './getAgendaColumnKey.util';

describe('getAgendaColumnKey', () => {
  it('keeps a resource whose id holds the separator apart from another', () => {
    expect(getAgendaColumnKey({ date: '2026-12-07', resourceId: 'a/b' })).toBe(
      '2026-12-07/a%2Fb',
    );
    expect(
      getAgendaColumnKey({ date: '2026-12-07', resourceId: 'a/b' }),
    ).not.toBe(getAgendaColumnKey({ date: '2026-12-07/a', resourceId: 'b' }));
  });
});
