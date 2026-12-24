// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  DesignSystemOrientation,
  DesignSystemSize,
} from '#ui/types/design-system.types';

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
  readonly orientation?: DesignSystemOrientation;
  readonly size?: DesignSystemSize;
};

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Button/Button.stylex.ts',
    '/src/components/Navbar/Navbar.fixtures.stylex.ts',
    '/src/components/Navbar/Navbar.stylex.ts',
    '/src/components/Navbar/NavbarItem/NavbarItem.stylex.ts',
    '/src/components/NavLink/NavLink.stylex.ts',
    '/src/components/Tooltip/TooltipContent/TooltipContent.stylex.ts',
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

const renderItem = ({
  isCompact = false,
  item,
  orientation = 'vertical',
  size = 'mini',
}: RenderArgs) =>
  render(
    <MemoryRouter>
      <ul>
        <NavbarItem
          isCompact={isCompact}
          item={item}
          orientation={orientation}
          size={size}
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

describe('NavbarItem icon-only items', () => {
  it('sizes the list item of a compact item to the square control', () => {
    renderItem({ isCompact: true, item: THEME_BUTTON });

    const item = screen.getByRole('listitem');

    expect(read({ element: item, property: 'width' })).toBe('1.75rem');
    expect(read({ element: item, property: 'justify-content' })).toBe('center');
  });

  it('lets a labelled item in a compact navbar keep a list item as wide as its label', () => {
    renderItem({
      isCompact: true,
      item: { ...THEME_BUTTON, isIconOnly: false },
    });

    const button = screen.getByRole('button', { name: 'Theme' });
    const item = screen.getByRole('listitem');

    expect(read({ element: item, property: 'width' })).toBeUndefined();
    expect(
      read({ element: item, property: 'justify-content' }),
    ).toBeUndefined();
    expect(read({ element: button, property: 'width' })).toBe('100%');
    expect(button.getAttribute('aria-label')).toBeNull();
    expect(
      read({ element: within(button).getByText('Theme'), property: 'display' }),
    ).toBe('block');
  });

  it('sizes the list item of an item that asks to be icon-only to the square control', () => {
    renderItem({ item: { ...THEME_BUTTON, isIconOnly: true } });

    expect(
      read({ element: screen.getByRole('listitem'), property: 'width' }),
    ).toBe('1.75rem');
  });

  it('shows the label of an icon-only item as its tooltip, to the right of the control', () => {
    renderItem({ isCompact: true, item: THEME_BUTTON });

    const tooltip = screen.getByRole('tooltip', { hidden: true });

    expect(tooltip.textContent).toBe('Theme');
    expect(read({ element: tooltip, property: 'position-area' })).toBe('right');
  });

  it('places the tooltip where the item asks', () => {
    renderItem({
      isCompact: true,
      item: { ...THEME_BUTTON, tooltipPlacement: 'bottom' },
    });

    expect(
      read({
        element: screen.getByRole('tooltip', { hidden: true }),
        property: 'position-area',
      }),
    ).toBe('bottom');
  });

  it('gives a labelled item no tooltip unless it asks for one', () => {
    renderItem({ item: THEME_BUTTON });

    expect(screen.queryByRole('tooltip', { hidden: true })).toBeNull();
  });
});

describe('NavbarItem orientation', () => {
  it('lays a control out along the navbar orientation', () => {
    renderItem({ item: THEME_BUTTON, orientation: 'horizontal', size: 'md' });

    expect(
      read({
        element: screen.getByRole('button', { name: 'Theme' }),
        property: 'justify-content',
      }),
    ).toBe('center');
  });

  it('lets the item orientation win over the navbar orientation', () => {
    renderItem({
      item: { ...THEME_BUTTON, orientation: 'vertical' },
      orientation: 'horizontal',
      size: 'md',
    });

    expect(
      read({
        element: screen.getByRole('button', { name: 'Theme' }),
        property: 'justify-content',
      }),
    ).toBe('flex-start');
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
