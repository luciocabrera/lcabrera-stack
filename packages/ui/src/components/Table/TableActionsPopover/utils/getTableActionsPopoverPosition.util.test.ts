import { describe, expect, it } from 'vite-plus/test';

import { getTableActionsPopoverPosition } from './getTableActionsPopoverPosition.util';

type RectArgs = {
  readonly bottom: number;
  readonly top: number;
};

type TopForArgs = {
  readonly spaceAbove: number;
  readonly spaceBelow: number;
};

const rect = ({ bottom, top }: RectArgs) => ({
  bottom,
  height: bottom - top,
  left: 0,
  right: 0,
  top,
  width: 0,
});

const topFor = ({ spaceAbove, spaceBelow }: TopForArgs) =>
  getTableActionsPopoverPosition({
    containerRect: rect({ bottom: 1000, top: 0 }),
    horizontalNudgePx: 0,
    menuGapPx: 0,
    menuRect: rect({ bottom: 100, top: 0 }),
    triggerRect: rect({ bottom: 1000 - spaceBelow, top: spaceAbove }),
    viewportPaddingPx: 0,
  }).top;

describe('getTableActionsPopoverPosition', () => {
  it.each([
    {
      expected: 850,
      name: 'more than enough',
      spaceAbove: 500,
      spaceBelow: 150,
    },
    { expected: 900, name: 'exactly enough', spaceAbove: 500, spaceBelow: 100 },
  ])(
    'opens below when the space below is $name, however much is above',
    ({ expected, spaceAbove, spaceBelow }) => {
      expect(topFor({ spaceAbove, spaceBelow })).toBe(expected);
    },
  );

  it('opens above when space below is short and there is more above, even if that is short too', () => {
    expect(topFor({ spaceAbove: 80, spaceBelow: 50 })).toBe(0);
  });

  it.each([
    { name: 'the same', spaceAbove: 50 },
    { name: 'less', spaceAbove: 20 },
  ])(
    'stays below when space below is short and the space above is $name',
    ({ spaceAbove }) => {
      expect(topFor({ spaceAbove, spaceBelow: 50 })).toBe(900);
    },
  );

  it('positions the menu below and right-aligned with the trigger cell when space is available', () => {
    const position = getTableActionsPopoverPosition({
      containerRect: {
        bottom: 500,
        height: 500,
        left: 0,
        right: 800,
        top: 0,
        width: 800,
      },
      horizontalNudgePx: 2,
      menuGapPx: 4,
      menuRect: {
        bottom: 0,
        height: 120,
        left: 0,
        right: 0,
        top: 0,
        width: 200,
      },
      triggerCellRight: 700,
      triggerRect: {
        bottom: 140,
        height: 24,
        left: 660,
        right: 684,
        top: 116,
        width: 24,
      },
      viewportPaddingPx: 8,
    });

    expect(position).toEqual({
      left: 502,
      top: 144,
    });
  });

  it('flips above when there is not enough space below', () => {
    const position = getTableActionsPopoverPosition({
      containerRect: {
        bottom: 300,
        height: 300,
        left: 0,
        right: 800,
        top: 0,
        width: 800,
      },
      horizontalNudgePx: 2,
      menuGapPx: 4,
      menuRect: {
        bottom: 0,
        height: 120,
        left: 0,
        right: 0,
        top: 0,
        width: 160,
      },
      triggerCellRight: 500,
      triggerRect: {
        bottom: 280,
        height: 24,
        left: 460,
        right: 484,
        top: 256,
        width: 24,
      },
      viewportPaddingPx: 8,
    });

    expect(position).toEqual({
      left: 342,
      top: 132,
    });
  });

  it('clamps to container boundaries when the menu would overflow', () => {
    const position = getTableActionsPopoverPosition({
      containerRect: {
        bottom: 220,
        height: 200,
        left: 20,
        right: 220,
        top: 20,
        width: 200,
      },
      horizontalNudgePx: 2,
      menuGapPx: 4,
      menuRect: {
        bottom: 0,
        height: 180,
        left: 0,
        right: 0,
        top: 0,
        width: 180,
      },
      triggerCellRight: 218,
      triggerRect: {
        bottom: 40,
        height: 20,
        left: 200,
        right: 220,
        top: 20,
        width: 20,
      },
      viewportPaddingPx: 8,
    });

    expect(position).toEqual({
      left: 32,
      top: 32,
    });
  });
});
