// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { getCompactControlStyle } from '#ui/components/Navbar/utils/getCompactControlStyle.util';

import { NavigationHeaderActions } from './NavigationHeaderActions.component';

afterEach(cleanup);

const baseProps = {
  controlButtonSize: 'sm' as const,
  controlTooltipPlacement: undefined,
  isCollapsed: false,
  isExpanded: true,
  navIconSize: 16,
  onToggleExpanded: vi.fn(),
};

describe('NavigationHeaderActions', () => {
  it('renders the collapse button when expanded', () => {
    render(<NavigationHeaderActions {...baseProps} />);

    expect(
      screen.getByRole('button', { name: /Collapse navigation/i }),
    ).toBeDefined();
  });

  it('renders the expand button when collapsed', () => {
    render(
      <NavigationHeaderActions
        {...baseProps}
        isCollapsed={true}
        isExpanded={false}
      />,
    );

    expect(
      screen.getByRole('button', { name: /Expand navigation/i }),
    ).toBeDefined();
  });

  it.each(['mini', 'sm', 'md'] as const)(
    'gives the %s toggle the box of a compact link',
    (size) => {
      render(
        <NavigationHeaderActions {...baseProps} controlButtonSize={size} />,
      );

      const linkBoxClasses =
        stylex.props(getCompactControlStyle(size)).className?.split(' ') ?? [];
      const toggle = screen.getByRole('button', {
        name: /Collapse navigation/i,
      });

      expect(linkBoxClasses).not.toHaveLength(0);
      expect([...toggle.classList]).toEqual(
        expect.arrayContaining(linkBoxClasses),
      );
    },
  );

  it('renders no pin or close control', () => {
    render(<NavigationHeaderActions {...baseProps} />);

    expect(
      screen.queryByRole('button', { name: /pin navigation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('button', { name: /Close navigation/i }),
    ).toBeNull();
  });

  it('calls onToggleExpanded when the expand/collapse button is clicked', () => {
    const onToggleExpanded = vi.fn();
    render(
      <NavigationHeaderActions
        {...baseProps}
        onToggleExpanded={onToggleExpanded}
      />,
    );

    screen.getByRole('button', { name: /Collapse navigation/i }).click();

    expect(onToggleExpanded).toHaveBeenCalledTimes(1);
  });
});
