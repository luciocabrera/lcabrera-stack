import { expect, it } from 'vite-plus/test';

import { toImagePosition } from './toImagePosition.util';

it('gives three numbers of four decimals and nothing else', () => {
  const part = { height: 1, size: 1 / 3, width: 1, x: 0.12345, y: 0.5 };

  expect(toImagePosition(part)).toStrictEqual({
    size: 0.3333,
    x: 0.1235,
    y: 0.5,
  });
});
