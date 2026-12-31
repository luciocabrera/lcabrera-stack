// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { PinIcon, PinOffIcon } from '#ui/components/Icons';
import { ICON_SIZE_MD } from '#ui/design-system/constants';

import { SidePanelHeaderToolbar } from './SidePanelHeaderToolbar.component';

afterEach(() => {
  cleanup();
});

describe('SidePanelHeaderToolbar', () => {
  it('shows "Pin drawer" button when not pinned', () => {
    render(
      <SidePanelHeaderToolbar
        isPinned={false}
        onClose={() => void 0}
        onTogglePin={() => void 0}
      />,
    );
    expect(screen.getByRole('button', { name: 'Pin drawer' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Close drawer' })).not.toBeNull();
  });

  it('shows "Unpin drawer" button when pinned', () => {
    render(
      <SidePanelHeaderToolbar
        isPinned
        onClose={() => void 0}
        onTogglePin={() => void 0}
      />,
    );
    expect(screen.getByRole('button', { name: 'Unpin drawer' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Close drawer' })).not.toBeNull();
  });

  it.each([
    { icon: <PinIcon size={ICON_SIZE_MD} />, isPinned: true, name: 'Unpin' },
    { icon: <PinOffIcon size={ICON_SIZE_MD} />, isPinned: false, name: 'Pin' },
  ])('draws the icon of "$name drawer"', ({ icon, isPinned, name }) => {
    const { container } = render(icon);
    render(
      <SidePanelHeaderToolbar
        isPinned={isPinned}
        onClose={() => void 0}
        onTogglePin={() => void 0}
      />,
    );

    const drawn = screen
      .getByRole('button', { name: `${name} drawer` })
      .querySelector('svg');

    expect(drawn?.isEqualNode(container.querySelector('svg'))).toBe(true);
  });

  it('shows only the close button without onTogglePin', () => {
    render(<SidePanelHeaderToolbar isPinned={false} onClose={() => void 0} />);

    expect(
      screen
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toStrictEqual(['Close drawer']);
  });

  it('calls onTogglePin when pin button is clicked', () => {
    const onTogglePin = vi.fn();
    render(
      <SidePanelHeaderToolbar
        isPinned={false}
        onClose={() => void 0}
        onTogglePin={onTogglePin}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Pin drawer' }));
    expect(onTogglePin).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(
      <SidePanelHeaderToolbar
        isPinned={false}
        onClose={onClose}
        onTogglePin={() => void 0}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close drawer' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
