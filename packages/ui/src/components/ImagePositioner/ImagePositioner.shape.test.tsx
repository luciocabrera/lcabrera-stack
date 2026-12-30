// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { ImagePositionerProps } from './ImagePositioner.types';

import { ImagePositioner } from './ImagePositioner.component';

const ARCH = '50% 37.5%';

const renderFrames = (shape?: ImagePositionerProps['shape']) => {
  const { container } = render(
    <ImagePositioner
      aspectRatio={0.75}
      label='Portrait'
      onChange={vi.fn()}
      previewWidths={[120, 64]}
      shape={shape}
      src='/portrait.webp'
      value={{ size: 1, x: 0.5, y: 0.5 }}
    />,
  );
  const [slider] = screen.getAllByRole('slider', { hidden: true });
  const frames = [...container.querySelectorAll('img')].map(
    ({ parentElement }) => parentElement,
  );

  return [slider?.parentElement, ...frames].map((frame) =>
    frame?.getAttribute('style')?.includes(ARCH),
  );
};

afterEach(cleanup);

describe('the shape of ImagePositioner', () => {
  it('arches the frame, its focus outline and every preview', () => {
    expect(renderFrames('arch')).toStrictEqual([true, true, true, true]);
  });

  it('is a rectangle when unset', () => {
    expect(renderFrames()).not.toContain(true);
  });
});
