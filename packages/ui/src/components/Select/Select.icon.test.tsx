// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { DesignSystemSize } from '#ui/types/design-system.types';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { Select } from './Select.component';
import { styles } from './Select.stylex';

const PATH = 'components/Select/Select.stylex.ts';

const SOURCES = import.meta.glob<string>('./Select.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  { path: PATH, source: SOURCES['./Select.stylex.ts'] ?? '' },
]);

const overrideStyles = stylex.create({
  centred: { alignSelf: 'center' },
});

const OPTIONS = [
  { label: 'Open', value: 'open' },
  { label: 'Closed', value: 'closed' },
] as const;

const renderIconSelect = (size?: DesignSystemSize) => {
  const onChange = vi.fn();

  render(
    <Select
      aria-label='State'
      customStylex={overrideStyles.centred}
      icon='*'
      onChange={onChange}
      options={OPTIONS}
      size={size}
    />,
  );

  const select = screen.getByRole<HTMLSelectElement>('combobox', {
    name: 'State',
  });

  return { frame: select.parentElement, onChange, select };
};

afterEach(cleanup);

describe('Select with an icon', () => {
  it('keeps the native select, its name and its options', () => {
    const { onChange, select } = renderIconSelect();

    fireEvent.change(select, { target: { value: 'closed' } });

    expect(onChange).toHaveBeenCalledOnce();
    expect([...select.options].map(({ text }) => text)).toEqual([
      'Open',
      'Closed',
    ]);
    expect(screen.getByText('*').getAttribute('aria-hidden')).toBe('true');
  });

  it.each(['height', 'width'])('is 44px in %s', (property) => {
    const { frame } = renderIconSelect('mini');

    expect(
      readStylexDeclaration({
        className: frame?.getAttribute('class') ?? undefined,
        property,
        rules,
      }),
    ).toBe('44px');
  });

  it.each([
    { property: 'background-image', value: 'none' },
    { property: 'padding-inline-end', value: '0' },
  ])('draws no arrow and keeps no room for it: $property', (args) => {
    const { select } = renderIconSelect();

    expect(
      readStylexDeclaration({
        className: select.className,
        property: args.property,
        rules,
      }),
    ).toBe(args.value);
  });

  it('draws the select the same whatever the size', () => {
    const { select } = renderIconSelect();
    const { className } = select;

    cleanup();

    expect(renderIconSelect('mini').select.className).toBe(className);
  });

  it('hides the chosen text in the control and shows it in the list', () => {
    const { select } = renderIconSelect();
    const [option] = select.options;

    expect(hasStylexStyle({ element: select, style: styles.iconOnly })).toBe(
      true,
    );
    expect(option).toBeDefined();
    expect(option?.className).toBe(stylex.props(styles.option).className);
  });

  it('puts the styles of the caller on the square, not on the select', () => {
    const { frame, select } = renderIconSelect();
    const [centred = ''] = [stylex.props(overrideStyles.centred).className];

    expect(frame?.classList.contains(centred)).toBe(true);
    expect(select.classList.contains(centred)).toBe(false);
  });

  it.each([false, null, ''])(
    'draws the plain select when icon is %j',
    (icon) => {
      render(
        <Select aria-label='State' icon={icon} options={OPTIONS} size='mini' />,
      );

      const { className } = screen.getByRole('combobox', { name: 'State' });

      cleanup();
      render(<Select aria-label='State' options={OPTIONS} size='mini' />);

      expect(screen.getByRole('combobox', { name: 'State' }).className).toBe(
        className,
      );
    },
  );
});
