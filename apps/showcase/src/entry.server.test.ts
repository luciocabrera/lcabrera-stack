import { expect, it } from 'vite-plus/test';

import { getTranslations } from '@/i18n/translations';

it('has every language loaded before the server answers a request', async () => {
  const { default: handleRequest } = await import('./entry.server');

  expect(handleRequest).toBeTypeOf('function');
  expect(getTranslations('es')?.common?.cancel).toBe('Cancelar');
});
