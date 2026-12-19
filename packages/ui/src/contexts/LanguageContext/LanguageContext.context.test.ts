import { describe, expect, it } from 'vite-plus/test';

import { LanguageContext } from './LanguageContext.context';

describe('LanguageContext', () => {
  it('names itself in React DevTools', () => {
    expect(LanguageContext.displayName).toBe('LanguageContext');
  });
});
