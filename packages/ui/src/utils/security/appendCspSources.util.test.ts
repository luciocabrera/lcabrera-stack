import { describe, expect, it } from 'vite-plus/test';

import { appendCspSources } from './appendCspSources.util';

const directives = Object.freeze({
  'img-src': Object.freeze(["'self'", 'data:']),
  'script-src': Object.freeze(["'self'"]),
});

describe('appendCspSources', () => {
  it('appends sources after the ones a directive has, once each', () => {
    expect(
      appendCspSources({
        additions: { 'img-src': ['data:', 'https://cdn.example'] },
        directives,
      }),
    ).toEqual({
      'img-src': ["'self'", 'data:', 'https://cdn.example'],
      'script-src': ["'self'"],
    });
  });

  it('adds a directive it does not have after the existing ones', () => {
    const appended = appendCspSources({
      additions: { 'worker-src': ["'self'"] },
      directives,
    });

    expect(Object.keys(appended)).toEqual([
      'img-src',
      'script-src',
      'worker-src',
    ]);
    expect(appended['worker-src']).toEqual(["'self'"]);
  });

  it('returns the directives unchanged when nothing is added', () => {
    expect(appendCspSources({ additions: {}, directives })).toEqual(directives);
  });
});
