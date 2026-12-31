import { describe, expect, it } from 'vite-plus/test';

import { resolvePinnedPanelRoom } from './resolvePinnedPanelRoom.util';

const NEEDED = (26 + 20) * 16;
const NEEDED_TO_RETURN = NEEDED + 2 * 16;

type ResolveArgs = {
  readonly from?: number;
  readonly to: number;
};

const resolve = ({ from, to }: ResolveArgs) =>
  resolvePinnedPanelRoom({
    currentRoom: from,
    rootFontSize: 16,
    tableWidth: to,
  });

describe('resolvePinnedPanelRoom', () => {
  it('leaves the panel what is over after the rows, from the needed width on', () => {
    expect(resolve({ to: NEEDED })).toBe(26 * 16);
    expect(resolve({ to: 1000 })).toBe(1000 - 20 * 16);
  });

  it('gives no room one pixel under the needed width', () => {
    expect(resolve({ to: NEEDED - 1 })).toBe(0);
    expect(resolve({ from: 26 * 16, to: NEEDED - 1 })).toBe(0);
  });

  it('keeps the room of a panel that has it down to the needed width', () => {
    expect(resolve({ from: 500, to: NEEDED })).toBe(26 * 16);
  });

  it('asks for a margin before it gives the room back', () => {
    expect(resolve({ from: 0, to: NEEDED })).toBe(0);
    expect(resolve({ from: 0, to: NEEDED_TO_RETURN - 1 })).toBe(0);
    expect(resolve({ from: 0, to: NEEDED_TO_RETURN })).toBe(28 * 16);
  });

  it('settles when a scrollbar comes and goes with the panel at the limit', () => {
    const SCROLLBAR = 17;
    const widthFor = (room: number | undefined) =>
      room === 0 ? NEEDED : NEEDED - SCROLLBAR;
    const first = resolve({ to: widthFor(undefined) });
    const second = resolve({ from: first, to: widthFor(first) });

    expect([
      first,
      second,
      resolve({ from: second, to: widthFor(second) }),
    ]).toStrictEqual([0, 0, 0]);
  });

  it('follows the font size of the page', () => {
    expect(
      resolvePinnedPanelRoom({
        currentRoom: undefined,
        rootFontSize: 20,
        tableWidth: 46 * 20 - 1,
      }),
    ).toBe(0);
  });

  it('keeps what it knew of a table that is not shown', () => {
    expect(resolve({ to: 0 })).toBeUndefined();
    expect(resolve({ from: 0, to: 0 })).toBe(0);
    expect(resolve({ from: 480, to: 0 })).toBe(480);
  });
});
