import { describe, expect, it } from 'vite-plus/test';

import { isSubmission } from './isSubmission.util';

describe('isSubmission', () => {
  it.each(['POST', 'PUT', 'PATCH', 'DELETE'] as const)(
    'is true for %s',
    (formMethod) => {
      expect(isSubmission(formMethod)).toBe(true);
    },
  );

  it.each([undefined, 'GET'] as const)('is false for %s', (formMethod) => {
    expect(isSubmission(formMethod)).toBe(false);
  });
});
