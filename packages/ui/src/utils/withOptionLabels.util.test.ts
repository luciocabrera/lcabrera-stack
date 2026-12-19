import { expect, it } from 'vite-plus/test';

import { withOptionLabels } from './withOptionLabels.util';

it('puts the active texts on the options, in their own order', () => {
  expect(
    withOptionLabels({
      labels: {
        left: { description: 'Al borde izquierdo', label: 'Izquierda' },
        right: { description: 'Al borde derecho', label: 'Derecha' },
      },
      options: [{ value: 'right' }, { value: 'left' }],
    }),
  ).toStrictEqual([
    { description: 'Al borde derecho', label: 'Derecha', value: 'right' },
    { description: 'Al borde izquierdo', label: 'Izquierda', value: 'left' },
  ]);
});
