import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

const { measureMock } = vi.hoisted(() => ({ measureMock: vi.fn() }));

vi.mock('./measureHeadingWidth.util', () => ({
  measureHeadingWidth: measureMock,
}));

import { resolveResizeMinWidth } from './resolveResizeMinWidth.util';

const handle = {} as HTMLElement;

beforeEach(() => {
  measureMock.mockReset().mockReturnValue(90);
});

describe('resolveResizeMinWidth', () => {
  it('keeps the minimum a column declares and measures nothing', () => {
    expect(
      resolveResizeMinWidth({ drawnWidth: 200, handle, minWidth: 40 }),
    ).toBe(40);
    expect(measureMock).not.toHaveBeenCalled();
  });

  it.each([
    { drawnWidth: 200, maxWidth: 400, minWidth: 60, wanted: 90 },
    { drawnWidth: 200, maxWidth: undefined, minWidth: 60, wanted: 90 },
    { drawnWidth: 70, maxWidth: 400, minWidth: 60, wanted: 70 },
    { drawnWidth: 200, maxWidth: 80, minWidth: 60, wanted: 80 },
    { drawnWidth: 200, maxWidth: 400, minWidth: 120, wanted: 120 },
    { drawnWidth: undefined, maxWidth: 400, minWidth: 60, wanted: 60 },
  ])(
    'stops at $wanted for a column drawn at $drawnWidth between $minWidth and $maxWidth',
    ({ wanted, ...widths }) => {
      expect(
        resolveResizeMinWidth({ ...widths, handle, shouldFitHeading: true }),
      ).toBe(wanted);
      expect(measureMock).toHaveBeenCalledWith(handle);
    },
  );
});
