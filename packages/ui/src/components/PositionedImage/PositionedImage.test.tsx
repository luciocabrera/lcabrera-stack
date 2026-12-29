// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { stubImageSize } from '#ui/utils/tests/stubImageSize.util';

import type { PositionedImageProps } from './PositionedImage.types';

import { PositionedImage } from './PositionedImage.component';
import { styles } from './PositionedImageFrame/PositionedImageFrame.stylex';

const PROPS = {
  alt: 'Robin Vos',
  src: '/robin.webp',
  value: { size: 0.5, x: 0.5, y: 0.5 },
} satisfies PositionedImageProps;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const getPicture = () => screen.getByAltText<HTMLImageElement>('Robin Vos');

/** The lengths StyleX hands to the element, in the order it writes them. */
const getPlace = () =>
  getPicture()
    .getAttribute('style')
    ?.match(/-?[\d.]+%/g)
    ?.map((length) => Math.round(Number(length.slice(0, -1))))
    .toSorted((first, second) => first - second);

describe('PositionedImage', () => {
  it('places the image once its size is known', () => {
    stubImageSize({ height: 400, width: 200 });
    render(<PositionedImage {...PROPS} />);

    expect(getPlace()).toBeUndefined();

    fireEvent.load(getPicture());

    // Twice as wide and four times as high as a square frame.
    expect(getPlace()).toEqual([-150, -50, 200, 400]);
  });

  it('finds an image that loaded before the page hydrated', () => {
    stubImageSize({ height: 400, isComplete: true, width: 200 });
    render(<PositionedImage {...PROPS} />);

    expect(getPlace()).toEqual([-150, -50, 200, 400]);
  });

  it('forgets the size when the address changes', () => {
    stubImageSize({ height: 400, width: 200 });

    const { rerender } = render(<PositionedImage {...PROPS} />);

    fireEvent.load(getPicture());
    rerender(<PositionedImage {...PROPS} src='/other.webp' />);

    expect(getPlace()).toBeUndefined();
  });

  it('keeps square corners unless it is asked for a circle', () => {
    const round = stylex.props(styles.round).className ?? '';
    const { rerender } = render(<PositionedImage {...PROPS} />);

    expect(getPicture().parentElement?.classList.contains(round)).toBe(false);

    rerender(<PositionedImage {...PROPS} isRound />);

    expect(getPicture().parentElement?.classList.contains(round)).toBe(true);
  });

  it('cannot be dragged out of the page', () => {
    render(<PositionedImage {...PROPS} />);

    expect(getPicture().getAttribute('draggable')).toBe('false');
  });

  it('tells when the image fails', () => {
    const onError = vi.fn<() => void>();

    render(<PositionedImage {...PROPS} onError={onError} />);
    fireEvent.error(getPicture());

    expect(onError).toHaveBeenCalledOnce();
  });
});
