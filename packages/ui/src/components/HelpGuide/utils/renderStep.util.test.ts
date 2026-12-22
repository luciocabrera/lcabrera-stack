import { describe, expect, it } from 'vite-plus/test';

import { renderStep } from './renderStep.util';

describe('renderStep', () => {
  it('draws the step as its text', () => {
    expect(
      renderStep({
        index: 1,
        step: 'Press Import.',
        topic: { id: 'import', title: 'Import' },
      }),
    ).toBe('Press Import.');
  });
});
