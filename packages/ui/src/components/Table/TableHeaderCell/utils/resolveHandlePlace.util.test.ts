import { expect, it } from 'vite-plus/test';

import { resolveHandlePlace } from './resolveHandlePlace.util';

it.each([
  { args: { isLastColumn: false, layout: 'static' }, place: 'between' },
  { args: { isLastColumn: true, layout: 'static' }, place: 'end' },
  { args: { isLastColumn: true, layout: 'virtual' }, place: 'between' },
  {
    args: { hasCornerRoom: true, isLastColumn: true, layout: 'static' },
    place: 'corner',
  },
] as const)('stands at "$place" for $args', ({ args, place }) => {
  expect(resolveHandlePlace(args)).toBe(place);
});
