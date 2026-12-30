import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { frameShapeStyles } from '../frameShape.stylex';
import { getFrameShapeStyle } from './getFrameShapeStyle.util';

const UNSET = { aspectRatio: 0.75, isRound: false, shape: undefined } as const;

describe('getFrameShapeStyle', () => {
  it('leaves a frame its own corners unless it is asked for a shape', () => {
    expect(getFrameShapeStyle(UNSET)).toBeUndefined();
  });

  it.each([{ isRound: true }, { shape: 'round' }] as const)(
    'draws a circle for %j',
    (args) => {
      expect(getFrameShapeStyle({ ...UNSET, ...args })).toBe(
        frameShapeStyles.round,
      );
    },
  );

  it('takes the shape before isRound', () => {
    expect(
      getFrameShapeStyle({ ...UNSET, isRound: true, shape: 'rectangle' }),
    ).toBeUndefined();
  });

  it.each([
    { aspectRatio: 0.75, radius: '50% 37.5%' },
    { aspectRatio: 1, radius: '50% 50%' },
  ])(
    'rounds the upper corners by half the width of a frame of $aspectRatio',
    ({ aspectRatio, radius }) => {
      const { style = {} } = stylex.props(
        getFrameShapeStyle({ ...UNSET, aspectRatio, shape: 'arch' }),
      );

      expect(new Set(Object.values(style))).toStrictEqual(new Set([radius]));
    },
  );
});
