import { expect, it } from 'vite-plus/test';

import { withOptionTranslations } from './withOptionTranslations.util';

it('puts the active texts on the options, in their own order', () => {
  expect(
    withOptionTranslations({
      options: [{ value: 'right' }, { value: 'left' }],
      translations: {
        left: { description: 'Al borde izquierdo', label: 'Izquierda' },
        right: { description: 'Al borde derecho', label: 'Derecha' },
      },
    }),
  ).toStrictEqual([
    { description: 'Al borde derecho', label: 'Derecha', value: 'right' },
    { description: 'Al borde izquierdo', label: 'Izquierda', value: 'left' },
  ]);
});
