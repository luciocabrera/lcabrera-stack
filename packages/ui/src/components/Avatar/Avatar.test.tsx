// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { expectServerMarkupMatchesClient } from '#ui/utils/tests/expectServerMarkupMatchesClient.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { AvatarProps } from './Avatar.types';

import { Avatar } from './Avatar.component';

const PHOTO = {
  name: 'Robin Vos',
  sizes: '40px',
  src: '/robin-96.webp',
  srcSet: '/robin-96.webp 96w, /robin-192.webp 192w',
} satisfies AvatarProps;

const getPicture = (container: HTMLElement) => container.querySelector('img');

type StubLoadStateArgs = {
  readonly complete: boolean;
  readonly naturalWidth: number;
};

const stubLoadState = ({ complete, naturalWidth }: StubLoadStateArgs) => {
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(
    complete,
  );
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(
    naturalWidth,
  );
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Avatar', () => {
  it('shows the initials and is an image named after the person', () => {
    const { container } = render(<Avatar name='Robin Vos' />);

    expect(screen.getByRole('img', { name: 'Robin Vos' }).textContent).toBe(
      'RV',
    );
    expect(getPicture(container)).toBeNull();
  });

  it('is hidden from assistive technology when it is decorative', () => {
    const { container } = render(<Avatar isDecorative name='Robin Vos' />);

    expect(screen.queryByRole('img')).toBeNull();
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(container.firstElementChild?.hasAttribute('aria-label')).toBe(false);
  });

  it('draws the picture with its sources and no name of its own', () => {
    const { container } = render(<Avatar {...PHOTO} />);
    const picture = getPicture(container);

    expect(picture?.getAttribute('alt')).toBe('');
    expect(picture?.getAttribute('src')).toBe(PHOTO.src);
    expect(picture?.getAttribute('srcset')).toBe(PHOTO.srcSet);
    expect(picture?.getAttribute('sizes')).toBe('40px');
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it.each(['', undefined])('draws no picture for the source "%s"', (src) => {
    const { container } = render(
      <Avatar name='Robin Vos' src={src} srcSet={PHOTO.srcSet} />,
    );

    expect(getPicture(container)).toBeNull();
  });

  it('leaves the initials when the picture fails, and tries a new one', () => {
    const { container, rerender } = render(<Avatar {...PHOTO} />);

    const picture = container.querySelector('img');

    if (!picture) throw new Error('The avatar drew no picture.');

    fireEvent.error(picture);

    expect(getPicture(container)).toBeNull();
    expect(screen.getByRole('img').textContent).toBe('RV');

    rerender(<Avatar name='Robin Vos' src='/robin-new.webp' />);

    expect(getPicture(container)?.getAttribute('src')).toBe('/robin-new.webp');
  });

  it.each([
    { complete: true, isShown: false, naturalWidth: 0 },
    { complete: true, isShown: true, naturalWidth: 96 },
    { complete: false, isShown: true, naturalWidth: 0 },
  ])(
    'shows the picture: $isShown when hydration finds it complete: $complete and $naturalWidth wide',
    async ({ isShown, ...state }) => {
      const tree = <Avatar {...PHOTO} />;
      const container = renderServerMarkup(tree);

      expect(getPicture(container)).not.toBeNull();

      stubLoadState(state);

      const { onRecoverableError, unmount } = await hydrateServerMarkup({
        container,
        tree,
      });

      expect(getPicture(container) !== null).toBe(isShown);
      expect(onRecoverableError).not.toHaveBeenCalled();
      unmount();
    },
  );

  it.each([
    { color: '#fffde7', text: '#000000' },
    { color: '#1a1a1a', text: '#ffffff' },
  ])('writes the initials on $color in $text', ({ color, text }) => {
    render(<Avatar color={color} name='Robin Vos' />);

    const style = screen.getByRole('img').getAttribute('style');

    expect(style).toContain(`--x-backgroundColor: ${color}`);
    expect(style).toContain(`--x-borderColor: ${color}`);
    expect(style).toContain(`--x-color: ${text}`);
  });

  it('draws only the ring in a colour it cannot measure', () => {
    render(<Avatar color='tomato' name='Robin Vos' />);

    const style = screen.getByRole('img').getAttribute('style');

    expect(style).toContain('--x-borderColor: tomato');
    expect(style).not.toContain('--x-backgroundColor');
  });

  it('renders the same on the server', () => {
    expectServerMarkupMatchesClient(<Avatar {...PHOTO} color='#2f855a' />);
  });
});
