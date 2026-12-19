// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { WidthPreset } from './ColumnWidthPresetButtons.types';

import { ColumnWidthPresetButtons } from './ColumnWidthPresetButtons.component';

const handlers = {
  onToggleDefault: vi.fn(),
  onToggleMax: vi.fn(),
  onToggleMin: vi.fn(),
};

const getButtonClassNames = (selectedPreset?: WidthPreset) => {
  const { unmount } = render(
    <ColumnWidthPresetButtons {...handlers} selectedPreset={selectedPreset} />,
  );
  const classNames = screen
    .getAllByRole('button')
    .map((button) => button.className);
  unmount();

  return classNames;
};

afterEach(cleanup);

describe('ColumnWidthPresetButtons', () => {
  it('writes its own texts until it is given others', () => {
    const { rerender } = render(<ColumnWidthPresetButtons {...handlers} />);

    expect(
      screen.getAllByRole('button').map((button) => button.textContent),
    ).toEqual([
      'Set to Min Width',
      'Set to Max Width',
      'Reset to Default Width',
    ]);

    rerender(
      <ColumnWidthPresetButtons
        {...handlers}
        defaultLabel='All default'
        maxLabel='All max'
        minLabel='All min'
      />,
    );

    expect(
      screen.getAllByRole('button').map((button) => button.textContent),
    ).toEqual(['All min', 'All max', 'All default']);
  });

  it.each([
    { index: 0, preset: 'min' },
    { index: 1, preset: 'max' },
    { index: 2, preset: 'default' },
  ] as const)(
    'marks only the $preset button when it is selected',
    ({ index, preset }) => {
      const idle = getButtonClassNames();
      const [idleClassName] = idle;
      const selected = getButtonClassNames(preset);

      expect(new Set(idle).size).toBe(1);

      expect(selected.map((className) => className !== idleClassName)).toEqual(
        [0, 1, 2].map((position) => position === index),
      );
    },
  );
});
