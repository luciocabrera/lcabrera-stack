import { describe, expect, it } from 'vite-plus/test';

import { ConfirmationContext } from './ConfirmationContext.context';

describe('ConfirmationContext', () => {
  it('names itself in React DevTools', () => {
    expect(ConfirmationContext.displayName).toBe('ConfirmationContext');
  });
});
