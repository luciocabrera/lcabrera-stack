import { describe, expect, it } from 'vite-plus/test';

import { TranslationsContext } from './TranslationsContext.context';

describe('TranslationsContext', () => {
  it('names itself in React DevTools', () => {
    expect(TranslationsContext.displayName).toBe('TranslationsContext');
  });
});
