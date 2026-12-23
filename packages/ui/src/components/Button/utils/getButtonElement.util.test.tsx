// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { fillProbes } from '../Button.fixtures.stylex';
import { getButtonElement } from './getButtonElement.util';

type ReadArgs = {
  readonly condition?: string;
  readonly element: Element;
  readonly property: string;
};

const COMMONS_PATH = 'design-system/tokens/commons.stylex.ts';

const NARROW = '@container (max-width: 60px)';

const SOURCES = import.meta.glob<string>(
  '/src/design-system/tokens/commons.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules([
  { path: COMMONS_PATH, source: SOURCES[`/src/${COMMONS_PATH}`] ?? '' },
]);

const read = ({ condition, element, property }: ReadArgs) =>
  readStylexDeclaration({
    className: element.getAttribute('class') ?? undefined,
    condition,
    property,
    rules,
  });

const classesOf = (style: stylex.StyleXStyles) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const renderPrimary = (args: Parameters<typeof getButtonElement>[0]) => {
  render(getButtonElement({ variant: 'primary', ...args }));

  return [...screen.getByTestId('button').classList];
};

afterEach(cleanup);

describe('getButtonElement', () => {
  it('returns a native button element', () => {
    render(getButtonElement({ children: 'Click me' }));

    const button = screen.getByTestId('button');
    expect(button.tagName).toBe('BUTTON');
  });

  it('renders children text inside the button', () => {
    render(getButtonElement({ children: 'Click me' }));

    expect(screen.getByTestId('button').textContent).toContain('Click me');
  });

  it('defaults the button type to "button"', () => {
    render(getButtonElement({ children: 'Default' }));

    expect(screen.getByTestId<HTMLButtonElement>('button').type).toBe('button');
  });

  it('lets a native type prop override the default', () => {
    render(getButtonElement({ children: 'Submit', type: 'submit' }));

    expect(screen.getByTestId<HTMLButtonElement>('button').type).toBe('submit');
  });

  it('renders as disabled when isDisabled is true', () => {
    render(getButtonElement({ children: 'Disabled', isDisabled: true }));

    expect(screen.getByTestId<HTMLButtonElement>('button').disabled).toBe(true);
  });

  it('renders as disabled when isBusy is true', () => {
    render(getButtonElement({ children: 'Busy', isBusy: true }));

    expect(screen.getByTestId<HTMLButtonElement>('button').disabled).toBe(true);
  });

  it('renders the icon slot when icon prop is provided', () => {
    render(
      getButtonElement({
        children: 'With Icon',
        icon: <span data-testid='icon'>★</span>,
      }),
    );

    expect(screen.getByTestId('icon')).not.toBeNull();
  });

  it('calls the onClick handler when clicked', () => {
    const handleClick = vi.fn();

    render(getButtonElement({ children: 'Clickable', onClick: handleClick }));

    fireEvent.click(screen.getByTestId('button'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('forwards native button attributes via rest props', () => {
    render(getButtonElement({ 'aria-label': 'save', children: 'Save' }));

    expect(screen.getByTestId('button').getAttribute('aria-label')).toBe(
      'save',
    );
  });

  it('applies StyleX classes for a non-default variant', () => {
    render(getButtonElement({ children: 'Ghost', variant: 'ghost' }));

    expect(screen.getByTestId('button').className).toBeTruthy();
  });

  it('produces identical classes across renders with the same args', () => {
    const firstRender = render(getButtonElement({ children: 'Stable' }));
    const firstClassName = firstRender.getByTestId('button').className;

    cleanup();

    const secondRender = render(getButtonElement({ children: 'Stable' }));

    expect(firstClassName).toBeTruthy();
    expect(firstClassName).toBe(secondRender.getByTestId('button').className);
  });

  it.each([
    { args: {}, name: 'resting' },
    { args: { isDisabled: true }, name: 'disabled' },
    { args: { isBusy: true }, name: 'busy' },
  ])(
    'keeps the brand fill under the overlay on a $name primary button',
    ({ args }) => {
      const classes = renderPrimary({ children: 'Save', ...args });

      expect(classes).toEqual(
        expect.arrayContaining([
          ...classesOf(fillProbes.brandFill),
          ...classesOf(fillProbes.isolated),
        ]),
      );
      expect(
        classes.filter((name) =>
          classesOf(fillProbes.transparentFill).includes(name),
        ),
      ).toEqual([]);
    },
  );

  it('lets customStylex replace the primary fill', () => {
    const classes = renderPrimary({
      children: 'Save',
      customStylex: fillProbes.transparentFill,
    });

    expect(classes).toEqual(
      expect.arrayContaining(classesOf(fillProbes.transparentFill)),
    );
    expect(
      classes.filter((name) => classesOf(fillProbes.brandFill).includes(name)),
    ).toEqual([]);
  });

  it('keeps a text-only label on screen at any width, with no container to collapse in', () => {
    render(getButtonElement({ children: 'Save changes' }));

    const button = screen.getByRole('button', { name: 'Save changes' });
    const label = screen.getByText('Save changes');

    expect(read({ element: button, property: 'container-type' })).toBe(
      undefined,
    );
    expect(read({ element: label, property: 'display' })).toBe('block');
    expect(
      read({ condition: NARROW, element: label, property: 'display' }),
    ).toBeUndefined();
    expect(
      read({ condition: NARROW, element: label, property: 'clip-path' }),
    ).toBeUndefined();
  });

  it('collapses an icon and label to the icon in a narrow button, keeping the label as its accessible name', () => {
    render(
      getButtonElement({
        children: 'Favourite',
        icon: <span aria-hidden='true'>★</span>,
      }),
    );

    const button = screen.getByRole('button', { name: 'Favourite' });
    const label = screen.getByText('Favourite');
    const narrow = (property: string) =>
      read({ condition: NARROW, element: label, property });

    expect(read({ element: button, property: 'container-type' })).toBe(
      'inline-size',
    );
    expect(read({ element: label, property: 'clip-path' })).toBe('none');
    expect(narrow('display')).toBeUndefined();
    expect([
      narrow('clip-path'),
      narrow('position'),
      narrow('height'),
      narrow('width'),
    ]).toStrictEqual(['inset(50%)', 'absolute', '1px', '1px']);
  });
});
