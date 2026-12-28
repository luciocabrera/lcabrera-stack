import type { ModuleOwner } from './uiBuild.types.ts';

export const getModuleOwner = (id: string): ModuleOwner => {
  const file = id.replaceAll('\\', '/');

  if (file.includes('/node_modules/')) return 'other';
  if (file.includes('/packages/ui/src/')) return 'ui';

  return file.includes('/apps/showcase/src/') ? 'app' : 'other';
};
