// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { ImagePositionerSection } from './ImagePositionerSection.component';

beforeEach(() => {
  const image = HTMLImageElement.prototype;

  vi.spyOn(image, 'naturalHeight', 'get').mockReturnValue(1200);
  vi.spyOn(image, 'naturalWidth', 'get').mockReturnValue(900);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderSection = () => {
  const Stub = createRoutesStub([
    { Component: ImagePositionerSection, path: '/' },
  ]);

  return render(<Stub />).container;
};

const loadImages = (container: HTMLElement) => {
  for (const image of container.querySelectorAll('img')) fireEvent.load(image);
};

describe('ImagePositionerSection', () => {
  it('keeps the portrait in the form and posts it', () => {
    const container = renderSection();
    const readPortrait = () =>
      container.querySelector<HTMLInputElement>('input[name="portrait"]')
        ?.value ?? '';

    loadImages(container);

    const start = readPortrait();
    const [slider] = screen.getAllByRole('slider', {
      name: 'Position from left to right',
    });

    if (slider === undefined) throw new Error('No portrait to move.');

    fireEvent.keyDown(slider, { key: 'ArrowRight' });

    expect(JSON.parse(readPortrait())).toEqual({
      size: 0.6,
      x: 0.538,
      y: 0.42,
    });
    expect(readPortrait()).not.toBe(start);
  });

  it('draws the cover where it was moved', () => {
    const container = renderSection();

    loadImages(container);

    const cover = screen.getByAltText('The cover as a visitor sees it');
    const before = cover.getAttribute('style');
    const slider = within(
      screen.getByRole('group', { name: 'Cover' }),
    ).getByRole('slider', { name: 'Position from left to right' });

    fireEvent.keyDown(slider, { key: 'ArrowUp' });

    expect(cover.getAttribute('style')).not.toBe(before);
  });
});
