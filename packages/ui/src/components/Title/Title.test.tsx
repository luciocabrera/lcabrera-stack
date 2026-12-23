// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, expectTypeOf, it } from 'vite-plus/test';

import { expectServerMarkupMatchesClient } from '#ui/utils/tests/expectServerMarkupMatchesClient.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { TitleLevel, TitleProps, TitleSize } from './Title.types';

import { Title } from './Title.component';
import { styles } from './Title.stylex';

afterEach(cleanup);

const LEVELS: readonly TitleLevel[] = [1, 2, 3, 4, 5, 6];
const SIZES: readonly TitleSize[] = ['sm', 'md', 'lg', 'xl'];

describe('Title', () => {
  it('renders nothing when title, icon, and actions are all missing', () => {
    const { container } = render(<Title />);
    expect(container.firstChild).toBeNull();
  });

  it('renders the toolbar look on an h2 by default, as before', () => {
    render(<Title data-testid='title'>Section</Title>);

    const heading = screen.getByRole('heading', { level: 2, name: 'Section' });
    const root = screen.getByTestId('title');

    expect(heading.tagName).toBe('H2');
    expect(hasStylexStyle({ element: heading, style: styles.title })).toBe(
      true,
    );
    expect(hasStylexStyle({ element: root, style: styles.container })).toBe(
      true,
    );
    expect(hasStylexStyle({ element: root, style: styles.toolbar })).toBe(true);
  });

  it('renders the icon and actions slots without a heading', () => {
    render(
      <Title
        actions={<button type='button'>Close</button>}
        icon={<svg aria-label='Section icon' role='img' />}
      />,
    );

    const icon = screen.getByRole('img', { name: 'Section icon' });
    const action = screen.getByRole('button', { name: 'Close' });

    expect(icon.parentElement).not.toBeNull();
    expect(
      hasStylexStyle({
        element: icon.parentElement as Element,
        style: styles.icon,
      }),
    ).toBe(true);
    expect(
      hasStylexStyle({
        element: action.parentElement as Element,
        style: styles.actions,
      }),
    ).toBe(true);
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it.each(LEVELS)('renders an h%i for level %i', (level) => {
    render(<Title level={level}>Levelled</Title>);

    expect(
      screen.getByRole('heading', { level, name: 'Levelled' }).tagName,
    ).toBe(`H${level}`);
  });

  it('keeps the toolbar heading styles at every level', () => {
    render(<Title level={1}>Toolbar</Title>);

    const heading = screen.getByRole('heading', { level: 1 });

    expect(hasStylexStyle({ element: heading, style: styles.title })).toBe(
      true,
    );
    expect(
      hasStylexStyle({ element: heading, style: styles.plainLevel[1] }),
    ).toBe(false);
  });

  it('renders a plain h1 with no gradient and no toolbar padding', () => {
    render(
      <Title data-testid='title' level={1} variant='plain'>
        Page
      </Title>,
    );

    const heading = screen.getByRole('heading', { level: 1, name: 'Page' });
    const root = screen.getByTestId('title');

    expect(hasStylexStyle({ element: heading, style: styles.title })).toBe(
      false,
    );
    expect(hasStylexStyle({ element: heading, style: styles.plainTitle })).toBe(
      true,
    );
    expect(hasStylexStyle({ element: root, style: styles.toolbar })).toBe(
      false,
    );
    expect(hasStylexStyle({ element: root, style: styles.container })).toBe(
      true,
    );
  });

  it.each(LEVELS)('sizes a plain heading from level %i', (level) => {
    render(
      <Title level={level} variant='plain'>
        Plain
      </Title>,
    );

    const heading = screen.getByRole('heading', { level });

    expect(
      hasStylexStyle({ element: heading, style: styles.plainLevel[level] }),
    ).toBe(true);
    expect(
      LEVELS.filter((other) => other !== level).some((other) =>
        hasStylexStyle({ element: heading, style: styles.plainLevel[other] }),
      ),
    ).toBe(false);
  });

  it('renders the plain variant the same at every size, since size belongs to the toolbar', () => {
    const renderings = SIZES.map((size) => {
      const { container } = render(
        <Title size={size} variant='plain'>
          Plain
        </Title>,
      );
      const root = container.firstElementChild;
      const classes = [root?.className, root?.querySelector('h2')?.className];

      cleanup();

      return classes;
    });

    expect(renderings[0]?.[1]).toBeDefined();
    expect(new Set(renderings.map((classes) => classes.join('|'))).size).toBe(
      1,
    );
  });

  it('keeps the roomy toolbar padding when no size is given', () => {
    render(<Title data-testid='title'>Roomy</Title>);

    const root = screen.getByTestId('title');

    expect(
      SIZES.some((size) =>
        hasStylexStyle({ element: root, style: styles.toolbarSize[size] }),
      ),
    ).toBe(false);
  });

  it.each(SIZES)('applies the %s density step to a sized toolbar', (size) => {
    render(
      <Title data-testid='title' size={size}>
        Sized
      </Title>,
    );

    const root = screen.getByTestId('title');

    expect(
      hasStylexStyle({ element: root, style: styles.toolbarSize[size] }),
    ).toBe(true);
  });

  it('passes div props through to the container', () => {
    render(
      <Title aria-label='Region heading' data-testid='title' id='page-title'>
        Passed
      </Title>,
    );

    const root = screen.getByTestId('title');

    expect(root.id).toBe('page-title');
    expect(root.getAttribute('aria-label')).toBe('Region heading');
  });

  it('applies a customStylex override to the container', () => {
    render(
      <Title customStylex={styles.actions} data-testid='title'>
        Custom
      </Title>,
    );

    expect(
      hasStylexStyle({
        element: screen.getByTestId('title'),
        style: styles.actions,
      }),
    ).toBe(true);
  });

  it.each(['plain', 'toolbar'] as const)(
    'applies headingStylex to the %s heading after its default size',
    (variant) => {
      render(
        <Title
          data-testid='title'
          headingStylex={styles.toolbarTitleSize.xl}
          level={3}
          size='sm'
          variant={variant}
        >
          Sized
        </Title>,
      );

      const heading = screen.getByRole('heading', { name: 'Sized' });
      const defaultSize =
        variant === 'plain' ? styles.plainLevel[3] : styles.toolbarTitleSize.sm;

      expect([
        hasStylexStyle({ element: heading, style: styles.toolbarTitleSize.xl }),
        hasStylexStyle({ element: heading, style: defaultSize }),
        hasStylexStyle({
          element: screen.getByTestId('title'),
          style: styles.toolbarTitleSize.xl,
        }),
      ]).toStrictEqual([true, false, false]);
    },
  );

  it.each([
    { level: 2, variant: 'toolbar' },
    { level: 1, variant: 'plain' },
    { level: 3, variant: 'plain' },
  ] as const)(
    'renders the same markup on the server as on the client ($variant, level $level)',
    ({ level, variant }) => {
      expectServerMarkupMatchesClient(
        <Title
          actions={<button type='button'>Act</button>}
          icon={<span>Icon</span>}
          level={level}
          variant={variant}
        >
          Server
        </Title>,
      );
    },
  );
});

describe('TitleProps', () => {
  it('takes div attributes but no className or style, which customStylex replaces', () => {
    expectTypeOf<TitleProps>().toHaveProperty('id');
    expectTypeOf<TitleProps>().toHaveProperty('customStylex');
    expectTypeOf<TitleProps>().not.toHaveProperty('className');
    expectTypeOf<TitleProps>().not.toHaveProperty('style');
  });
});
