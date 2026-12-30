import { describe, expect, it } from 'vite-plus/test';

import { TableDefaultsContext } from './TableDefaultsContext.context';

describe('TableDefaultsContext', () => {
  it('names itself in React DevTools', () => {
    expect(TableDefaultsContext.displayName).toBe('TableDefaultsContext');
  });
});
