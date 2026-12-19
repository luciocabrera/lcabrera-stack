import { expect, it, vi } from 'vite-plus/test';

import { getAllSettingsActions } from './getAllSettingsActions.util';

it('offers to clear first and to reset second, each with its own text', () => {
  const onClear = vi.fn();
  const onReset = vi.fn();

  expect(
    getAllSettingsActions({
      onClear,
      onReset,
      translations: { clearAllSettings: 'Borrar', resetAllSettings: 'Volver' },
    }),
  ).toMatchObject([
    { label: 'Borrar', onClick: onClear },
    { label: 'Volver', onClick: onReset },
  ]);
});
