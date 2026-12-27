// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { ToggleSwitch } from '#ui/components/ToggleSwitch';
import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { getColorTokenName } from '#ui/utils/tests/getColorTokenName.util';
import { getThemeTokenContrast } from '#ui/utils/tests/getThemeTokenContrast.util';
import { PAGE_BACKGROUNDS } from '#ui/utils/tests/tests.constants';

const WCAG_AA_NON_TEXT = 3;

const read = await createStylexDeclarationReader(
  import.meta.glob<string>(
    '/src/components/ToggleSwitch/ToggleSwitch.stylex.ts',
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const CASES = (['light', 'dark'] as const).flatMap((theme) =>
  [
    { isChecked: false, state: 'off' },
    { isChecked: true, state: 'on' },
  ].flatMap((state) =>
    PAGE_BACKGROUNDS.map((page) => ({
      ...state,
      page,
      pageName: getColorTokenName(page),
      theme,
    })),
  ),
);

const readTokens = (isChecked: boolean) => {
  render(
    <ToggleSwitch isChecked={isChecked} label='Alerts' onChange={vi.fn()} />,
  );

  const track = screen.getByRole('switch').parentElement as HTMLElement;
  const knob = track.querySelector<HTMLElement>(
    'span[aria-hidden]',
  ) as HTMLElement;

  return {
    icon: read({ element: knob, property: 'color' }) ?? '',
    knob: read({ element: knob, property: 'background-color' }) ?? '',
    track: read({ element: track, property: 'background-color' }) ?? '',
  };
};

afterEach(cleanup);

describe('the ToggleSwitch colour tokens', () => {
  it.each(CASES)(
    '$theme, $state: the knob is 3:1 on its track over $pageName',
    ({ isChecked, page, theme }) => {
      const { knob, track } = readTokens(isChecked);

      expect(
        getThemeTokenContrast({
          background: track,
          foreground: knob,
          surface: page,
          theme,
        }),
      ).toBeGreaterThanOrEqual(WCAG_AA_NON_TEXT);
    },
  );

  it.each(CASES)(
    '$theme, $state: an icon is 3:1 on the knob over $pageName',
    ({ isChecked, page, theme }) => {
      const { icon, knob, track } = readTokens(isChecked);

      expect(
        getThemeTokenContrast({
          background: knob,
          foreground: icon,
          surface: [page, track],
          theme,
        }),
      ).toBeGreaterThanOrEqual(WCAG_AA_NON_TEXT);
    },
  );
});
