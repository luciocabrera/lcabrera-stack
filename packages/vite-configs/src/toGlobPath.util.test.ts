import { describe, expect, it } from 'vite-plus/test';

import { toGlobPath } from './toGlobPath.util.ts';

describe('toGlobPath', () => {
  it('leaves a path with no glob syntax as it is', () => {
    expect(
      toGlobPath(
        '/repo/node_modules/.pnpm/@scope+lib@1.0.0_react@19/node_modules/@scope/lib/src',
      ),
    ).toBe(
      '/repo/node_modules/.pnpm/@scope+lib@1.0.0_react@19/node_modules/@scope/lib/src',
    );
  });

  it('escapes the characters a glob reads as syntax', () => {
    expect(toGlobPath('/work/app (copy)/[draft]/{a,b}/*?|')).toBe(
      String.raw`/work/app \(copy\)/\[draft\]/\{a,b\}/\*\?\|`,
    );
  });

  it('escapes every negation mark and an extglob opener', () => {
    expect(toGlobPath('!/a+(b)/c@(d)/e!(f)/g!h')).toBe(
      String.raw`\!/a\+\(b\)/c\@\(d\)/e\!\(f\)/g\!h`,
    );
  });

  it('turns Windows separators into the forward slashes a glob reads', () => {
    expect(toGlobPath(String.raw`C:\Users\dev\app\src`)).toBe(
      'C:/Users/dev/app/src',
    );
  });
});
