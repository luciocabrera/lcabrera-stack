// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { getThemeTokenContrast } from '#ui/utils/tests/getThemeTokenContrast.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { NavbarGroupHeadingProps } from './NavbarGroupHeading.types';

import { NavbarGroupHeading } from './NavbarGroupHeading.component';
import { styles } from './NavbarGroupHeading.stylex';

const HEADING_PROPS: NavbarGroupHeadingProps = {
  id: 'heading',
  isCollapsible: true,
  isCurrent: false,
  isOpen: true,
  label: 'Content',
  listId: 'list',
  onToggle: () => undefined,
  size: 'md',
};

const CONTRAST_CASES = (['light', 'dark'] as const).flatMap((theme) =>
  (['backgroundPrimary', 'backgroundSecondary'] as const).flatMap((surface) =>
    ([surface, 'hover'] as const).map((background) => ({
      background,
      surface,
      theme,
    })),
  ),
);

const renderHeading = (props: Partial<NavbarGroupHeadingProps>) => {
  render(<NavbarGroupHeading {...HEADING_PROPS} {...props} />);

  const button = screen.getByRole('button', { name: 'Content' });

  return {
    button,
    chevron: button.querySelector('svg')?.parentElement as HTMLElement,
  };
};

afterEach(cleanup);

describe('NavbarGroupHeading', () => {
  it.each([true, false])(
    'looks like a heading with isCollapsible %s',
    (isCollapsible) => {
      render(
        <NavbarGroupHeading {...HEADING_PROPS} isCollapsible={isCollapsible} />,
      );

      const heading = document.querySelector('#heading') as HTMLElement;

      expect(heading.textContent).toBe('Content');
      expect(hasStylexStyle({ element: heading, style: styles.heading })).toBe(
        true,
      );
    },
  );

  it.each(CONTRAST_CASES)(
    'reads on $background over $surface in the $theme theme',
    ({ background, surface, theme }) => {
      expect(
        getThemeTokenContrast({
          background: colors[background],
          foreground: colors.textSecondary,
          surface: colors[surface],
          theme,
        }),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('draws its chevron at the end of the row', () => {
    const { chevron } = renderHeading({});

    expect(
      hasStylexStyle({
        element: chevron.parentElement as HTMLElement,
        style: styles.chevronSlot,
      }),
    ).toBe(true);
  });

  it.each([true, false])('points its chevron by isOpen %s', (isOpen) => {
    const { chevron } = renderHeading({ isOpen });

    expect(
      hasStylexStyle({ element: chevron, style: styles.chevronFolded }),
    ).toBe(!isOpen);
  });

  it.each([true, false])('is marked by isCurrent %s', (isCurrent) => {
    const { button } = renderHeading({ isCurrent });

    expect(button.getAttribute('aria-current')).toBe(isCurrent ? 'true' : null);
    expect(hasStylexStyle({ element: button, style: styles.current })).toBe(
      isCurrent,
    );
  });
});
