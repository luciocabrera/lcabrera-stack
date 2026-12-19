// @vitest-environment jsdom

import { expect, it, vi } from 'vite-plus/test';

import { getTranslations } from '@/i18n/translations';

const { hydrateApp } = vi.hoisted(() => ({ hydrateApp: vi.fn() }));

vi.mock('@lcabrera/ui/entry/hydrateApp.util', () => ({ hydrateApp }));

it('loads the texts of the page language before it hydrates', async () => {
  document.documentElement.lang = 'es';
  hydrateApp.mockImplementation(() => getTranslations('es')?.common?.cancel);

  await import('./entry.client');

  expect(hydrateApp).toHaveReturnedWith('Cancelar');
});
