// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import type { NavbarItemConfig } from '../Navbar.types';

import { itemProbes } from '../Navbar.fixtures.stylex';
import { NavbarItem } from './NavbarItem.component';

type ReadArgs = {
  readonly element: Element;
  readonly property: string;
};

type RenderArgs = {
  readonly isCompact?: boolean;
  readonly item: NavbarItemConfig;
};

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Button/Button.stylex.ts',
    '/src/components/Navbar/Navbar.fixtures.stylex.ts',
    '/src/components/Navbar/Navbar.stylex.ts',
    '/src/components/Navbar/NavbarItem/NavbarItem.stylex.ts',
    '/src/components/NavLink/NavLink.stylex.ts',
    '/src/design-system/tokens/commons.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  Object.entries(SOURCES).map(([path, source]) => ({
    path: path.replace(/^\/src\//u, ''),
    source,
  })),
);

const read = ({ element, property }: ReadArgs) =>
  readStylexDeclaration({
    className: element.getAttribute('class') ?? undefined,
    property,
    rules,
  });

const THEME_BUTTON: NavbarItemConfig = {
  'aria-pressed': true,
  label: 'Theme',
  onClick: () => void 0,
  type: 'button',
};

const HOME_LINK: NavbarItemConfig = {
  label: 'Home',
  to: '/home',
  type: 'link',
};

const renderItem = ({ isCompact = false, item }: RenderArgs) =>
  render(
    <MemoryRouter>
      <ul>
        <NavbarItem
          isCompact={isCompact}
          item={item}
          orientation='vertical'
          size='mini'
        />
      </ul>
    </MemoryRouter>,
  );

afterEach(cleanup);

describe('NavbarItem at the mini size', () => {
  it('stretches a labelled button item across its row instead of drawing the square mini box', () => {
    renderItem({ item: THEME_BUTTON });

    const button = screen.getByRole('button', { name: 'Theme' });

    expect(read({ element: button, property: 'height' })).toBe('1.75rem');
    expect(read({ element: button, property: 'width' })).toBe('100%');
    expect(
      read({ element: within(button).getByText('Theme'), property: 'display' }),
    ).toBe('block');
  });

  it('gives a labelled button item the width a labelled link item gets', () => {
    renderItem({ item: THEME_BUTTON });
    renderItem({ item: HOME_LINK });

    expect(
      read({
        element: screen.getByRole('button', { name: 'Theme' }),
        property: 'width',
      }),
    ).toBe(
      read({
        element: screen.getByRole('link', { name: 'Home' }),
        property: 'width',
      }),
    );
  });

  it('aligns a button item label and a link item label to the start', () => {
    renderItem({ item: THEME_BUTTON });
    renderItem({ item: HOME_LINK });

    const button = screen.getByRole('button', { name: 'Theme' });
    const link = screen.getByRole('link', { name: 'Home' });

    expect(read({ element: button, property: 'text-align' })).toBe('start');
    expect(read({ element: link, property: 'text-align' })).toBe('start');
    expect(read({ element: button, property: 'justify-content' })).toBe(
      read({ element: link, property: 'justify-content' }),
    );
  });

  it('keeps a compact item square, icon-only and named by its label', () => {
    renderItem({ isCompact: true, item: THEME_BUTTON });

    const button = screen.getByRole('button', { name: 'Theme' });

    expect(read({ element: button, property: 'width' })).toBe('1.75rem');
    expect(read({ element: button, property: 'min-width' })).toBe('1.75rem');
    expect(read({ element: button, property: 'text-align' })).toBeUndefined();
    expect(
      read({ element: within(button).getByText('Theme'), property: 'display' }),
    ).toBe('none');
  });

  it('keeps an item that asks to be icon-only square outside a compact navbar', () => {
    renderItem({ item: { ...THEME_BUTTON, isIconOnly: true } });

    const button = screen.getByRole('button', { name: 'Theme' });

    expect(read({ element: button, property: 'width' })).toBe('1.75rem');
    expect(button.getAttribute('aria-label')).toBe('Theme');
  });
});

describe('NavbarItem button props', () => {
  it('forwards the ButtonProps its config accepts to the rendered button', () => {
    const onClick = vi.fn();

    renderItem({
      item: {
        'aria-describedby': 'theme-hint',
        'aria-pressed': true,
        id: 'theme-toggle',
        label: 'Theme',
        name: 'theme',
        onClick,
        title: 'Switch the colour theme',
        type: 'button',
        value: 'dark',
      },
    });

    const button = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Theme',
    });

    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-describedby')).toBe('theme-hint');
    expect(button.id).toBe('theme-toggle');
    expect(button.name).toBe('theme');
    expect(button.title).toBe('Switch the colour theme');
    expect(button.value).toBe('dark');
    expect(button.type).toBe('button');
    expect(button.hasAttribute('label')).toBe(false);
    button.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('lets the item aria-label name a compact button', () => {
    renderItem({
      isCompact: true,
      item: { ...THEME_BUTTON, 'aria-label': 'Switch the colour theme' },
    });

    expect(
      screen.getByRole('button', { name: 'Switch the colour theme' }),
    ).toBeDefined();
  });

  it('applies the item customStylex over the navbar style', () => {
    renderItem({
      item: { ...THEME_BUTTON, customStylex: itemProbes.endAligned },
    });

    const button = screen.getByRole('button', { name: 'Theme' });

    expect(read({ element: button, property: 'width' })).toBe('12rem');
    expect(read({ element: button, property: 'text-align' })).toBe('end');
  });

  it('shows the tooltip the item asks for on a labelled button', () => {
    renderItem({
      item: { ...THEME_BUTTON, tooltipContent: 'Switch the colour theme' },
    });

    expect(screen.getByRole('tooltip', { hidden: true }).textContent).toBe(
      'Switch the colour theme',
    );
  });
});
