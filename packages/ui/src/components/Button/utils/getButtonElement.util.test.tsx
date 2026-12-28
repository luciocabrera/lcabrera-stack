// @vitest-environment jsdom

import type { SubmitEvent } from 'react';

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { fillProbes, partProbes } from '../Button.fixtures.stylex';
import { buttonStyles } from '../Button.stylex';
import { getButtonElement } from './getButtonElement.util';

type ReadArgs = {
  readonly condition?: string;
  readonly element: Element;
  readonly property: string;
};

const COMMONS_PATH = 'design-system/tokens/commons.stylex.ts';

const FIXTURES_PATH = 'components/Button/Button.fixtures.stylex.ts';

const NARROW = '@container (max-width: 60px)';

const SOURCES = import.meta.glob<string>(
  [
    '/src/design-system/tokens/commons.stylex.ts',
    '/src/components/Button/Button.fixtures.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  [COMMONS_PATH, FIXTURES_PATH].map((path) => ({
    path,
    source: SOURCES[`/src/${path}`] ?? '',
  })),
);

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

  it('keeps the focus when it becomes busy, and says it is unavailable', () => {
    const { rerender } = render(getButtonElement({ children: 'Save' }));
    const button = screen.getByRole<HTMLButtonElement>('button');
    button.focus();
    expect(button.hasAttribute('aria-disabled')).toBe(false);

    rerender(
      getButtonElement({
        'aria-disabled': false,
        children: 'Save',
        isBusy: true,
      }),
    );

    expect(document.activeElement).toBe(button);
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).toBe('true');
  });

  it('is disabled when it is both busy and disabled', () => {
    render(
      getButtonElement({ children: 'Save', isBusy: true, isDisabled: true }),
    );

    expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(true);
  });

  it('neither acts nor submits its form while busy', () => {
    const onClick = vi.fn();
    const onBodyClick = vi.fn();
    const onSubmit = vi.fn((event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
    });
    const toForm = (isBusy: boolean) => (
      <form onSubmit={onSubmit}>
        {getButtonElement({
          children: 'Save',
          isBusy,
          onClick,
          type: 'submit',
        })}
      </form>
    );
    document.body.addEventListener('click', onBodyClick);
    const { rerender } = render(toForm(true));

    fireEvent.click(screen.getByRole('button'));
    expect(onBodyClick).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(toForm(false));
    fireEvent.click(screen.getByRole('button'));
    document.body.removeEventListener('click', onBodyClick);
    expect(onBodyClick).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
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

  it('applies labelStylex to the label after its own styles', () => {
    render(
      getButtonElement({
        children: 'Withdraw',
        labelStylex: partProbes.wrappingLabel,
      }),
    );

    expect(
      read({ element: screen.getByText('Withdraw'), property: 'white-space' }),
    ).toBe('normal');
  });

  it('applies iconStylex to the icon box after its own size', () => {
    render(
      getButtonElement({
        children: 'Favourite',
        icon: <span data-testid='icon'>★</span>,
        iconStylex: partProbes.icon22,
      }),
    );

    const box = screen.getByTestId('icon').parentElement as Element;

    expect([
      read({ element: box, property: 'height' }),
      read({ element: box, property: 'width' }),
    ]).toStrictEqual(['22px', '22px']);
  });

  it('truncates a long label with an ellipsis and clips it a bleed outside the text, so a short one keeps its overhang', () => {
    render(getButtonElement({ children: 'Withdraw' }));

    const label = screen.getByText('Withdraw');
    const bleed = read({ element: label, property: 'padding-inline' });

    expect([
      read({ element: label, property: 'overflow' }),
      read({ element: label, property: 'text-overflow' }),
      read({ element: label, property: 'white-space' }),
    ]).toStrictEqual(['hidden', 'ellipsis', 'nowrap']);
    expect(bleed).toMatch(/^var\(--/u);
    expect(read({ element: label, property: 'margin-inline' })).toBe(
      `calc(-1 * ${bleed ?? ''})`,
    );
  });

  it('renders children without the label wrapper, as flex items spaced by the button gap', () => {
    render(
      getButtonElement({
        children: [
          'Likes',
          <span data-testid='count' key='count'>
            12
          </span>,
        ],
        hasLabelWrapper: false,
        icon: <span data-testid='icon'>♥</span>,
      }),
    );

    const button = screen.getByRole('button', { name: '♥Likes12' });

    expect(
      [...button.childNodes].map((node) =>
        node instanceof Element ? node.textContent : `text:${node.textContent}`,
      ),
    ).toStrictEqual(['♥', 'text:Likes', '12']);
    expect(screen.getByTestId('count').parentElement).toBe(button);
    expect(read({ element: button, property: 'display' })).toBe('inline-flex');
    expect(read({ element: button, property: 'gap' })).toMatch(/^var\(--/u);
    expect(read({ element: button, property: 'container-type' })).toBe(
      undefined,
    );
  });

  it('keeps the label of an icon-only button hidden without the wrapper prop', () => {
    render(
      getButtonElement({
        children: 'Favourite',
        hasLabelWrapper: false,
        icon: <span aria-hidden='true'>★</span>,
        isIconOnly: true,
      }),
    );

    expect(
      hasStylexStyle({
        element: screen.getByText('Favourite'),
        style: buttonStyles.labelHidden,
      }),
    ).toBe(true);
  });

  it('keeps the default label and icon box when no part style is given', () => {
    render(
      getButtonElement({
        children: 'Favourite',
        icon: <span data-testid='icon'>★</span>,
      }),
    );

    const label = screen.getByText('Favourite');
    const box = screen.getByTestId('icon').parentElement as Element;

    expect(
      ['display', 'flex', 'white-space', 'text-overflow'].map((property) =>
        read({ element: label, property }),
      ),
    ).toStrictEqual(['block', '1 1 auto', 'nowrap', 'ellipsis']);
    expect(
      ['display', 'height', 'width', 'flex-shrink'].map((property) =>
        read({ element: box, property }),
      ),
    ).toStrictEqual(['flex', '20px', '20px', '0']);
    expect(label.parentElement).toBe(screen.getByRole('button'));
  });
});
