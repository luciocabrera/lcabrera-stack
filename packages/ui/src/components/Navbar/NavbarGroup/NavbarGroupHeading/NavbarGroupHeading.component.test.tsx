// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { NavbarGroupHeadingProps } from './NavbarGroupHeading.types';

import { NavbarGroupHeading } from './NavbarGroupHeading.component';
import { styles } from './NavbarGroupHeading.stylex';

const renderHeading = (props: Partial<NavbarGroupHeadingProps>) => {
  render(
    <NavbarGroupHeading
      id='heading'
      isCollapsible
      isCurrent={false}
      isOpen
      label='Content'
      listId='list'
      onToggle={() => undefined}
      size='md'
      {...props}
    />,
  );

  const button = screen.getByRole('button', { name: 'Content' });

  return {
    button,
    chevron: button.querySelector('svg')?.parentElement as HTMLElement,
  };
};

afterEach(cleanup);

describe('NavbarGroupHeading', () => {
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
