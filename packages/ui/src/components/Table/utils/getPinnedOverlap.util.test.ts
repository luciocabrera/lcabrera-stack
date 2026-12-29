import { describe, expect, it } from 'vite-plus/test';

import { getPinnedOverlap } from './getPinnedOverlap.util';

const VIEW = { left: 100, right: 300 };

describe('getPinnedOverlap', () => {
  it.each([
    { control: { left: 100, right: 300 }, name: 'fits exactly', overlap: 0 },
    { control: { left: 150, right: 200 }, name: 'is in view', overlap: 0 },
    { control: { left: 60, right: 90 }, name: 'is at the left', overlap: -40 },
    {
      control: { left: 280, right: 330 },
      name: 'is at the right',
      overlap: 30,
    },
    {
      control: { left: 120, right: 420 },
      name: 'is wider than the view, so its start shows',
      overlap: 20,
    },
    {
      control: { left: 90, right: 420 },
      name: 'reaches past both sides, so its start shows',
      overlap: -10,
    },
  ])('is $overlap when the control $name', ({ control, overlap }) => {
    expect(getPinnedOverlap({ control, view: VIEW })).toBe(overlap);
  });
});
