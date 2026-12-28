import { describe, expect, it } from 'vite-plus/test';

import { getModuleOwner } from './getModuleOwner.util.ts';

describe('getModuleOwner', () => {
  it.each([
    ['/repo/packages/ui/src/components/Button/Button.component.tsx', 'ui'],
    ['/repo/packages/ui/src/entry/hydrateApp.util.tsx?v=1', 'ui'],
    [String.raw`C:\repo\packages\ui\src\public-api.ts`, 'ui'],
    ['/repo/apps/showcase/src/root.tsx?__react-router-build-client', 'app'],
    ['/repo/packages/utils/src/index.ts', 'other'],
    ['/repo/node_modules/@lcabrera/ui/packages/ui/src/a.ts', 'other'],
    ['/repo/apps/showcase/node_modules/a/apps/showcase/src/b.ts', 'other'],
    ['\0virtual:react-router/server-build', 'other'],
  ])('reads %s as %s', (id, owner) => {
    expect(getModuleOwner(id)).toBe(owner);
  });
});
