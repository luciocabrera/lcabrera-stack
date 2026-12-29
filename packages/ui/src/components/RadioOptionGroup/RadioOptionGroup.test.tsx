// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { RadioOptionGroup } from './RadioOptionGroup.component';
import { styles } from './RadioOptionGroup.stylex';

const SOURCES = import.meta.glob<string>('./RadioOptionGroup.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/RadioOptionGroup/RadioOptionGroup.stylex.ts',
    source: SOURCES['./RadioOptionGroup.stylex.ts'] ?? '',
  },
]);

afterEach(cleanup);

const options = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { description: 'With description', label: 'Option C', value: 'c' },
] as const;

describe('RadioOptionGroup', () => {
  it('renders a radio for each option', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='a'
      />,
    );

    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('is a radio group that takes its name and description from outside', () => {
    render(
      <>
        <span id='label'>Priority</span>
        <RadioOptionGroup
          aria-describedby='hint'
          aria-labelledby='label'
          name='group'
          onChange={vi.fn()}
          options={[...options]}
          value='a'
        />
      </>,
    );

    expect(
      screen
        .getByRole('radiogroup', { name: 'Priority' })
        .getAttribute('aria-describedby'),
    ).toBe('hint');
  });

  it('marks the matching option as checked', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='b'
      />,
    );

    expect(
      screen.getByRole<HTMLInputElement>('radio', { name: /Option B/i })
        .checked,
    ).toBe(true);
  });

  it('calls onChange with the selected value when a radio is clicked', () => {
    const handleChange = vi.fn();

    render(
      <RadioOptionGroup
        name='group'
        onChange={handleChange}
        options={[...options]}
        value='a'
      />,
    );

    fireEvent.click(screen.getByRole('radio', { name: /Option B/i }));

    expect(handleChange).toHaveBeenCalledWith('b');
  });

  it('applies the selected-accent styles only to the checked option card', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='b'
      />,
    );

    const selectedClassName =
      stylex.props(styles.optionSelected).className ?? '';
    expect(selectedClassName.length).toBeGreaterThan(0);

    const selectedCard = screen
      .getByRole<HTMLInputElement>('radio', { name: /Option B/i })
      .closest('label') as HTMLLabelElement;
    const unselectedCard = screen
      .getByRole<HTMLInputElement>('radio', { name: /Option A/i })
      .closest('label') as HTMLLabelElement;

    const selectedHasAccent = selectedClassName
      .split(' ')
      .every((cls) => selectedCard.className.includes(cls));
    const unselectedHasAccent = selectedClassName
      .split(' ')
      .some((cls) => unselectedCard.className.includes(cls));

    expect(selectedHasAccent).toBe(true);
    expect(unselectedHasAccent).toBe(false);
  });

  it('fills the circle of the checked option only', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='b'
      />,
    );

    expect(
      screen
        .getAllByRole('radio')
        .map((element) =>
          hasStylexStyle({ element, style: styles.radioChecked }),
        ),
    ).toStrictEqual([false, true, false]);
  });

  it('applies the shared interactive-card surface to unselected option cards', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='b'
      />,
    );

    const surfaceClassName =
      stylex.props(surfaceStyles.interactiveCard).className ?? '';
    expect(surfaceClassName.length).toBeGreaterThan(0);

    const unselectedCard = screen
      .getByRole<HTMLInputElement>('radio', { name: /Option A/i })
      .closest('label') as HTMLLabelElement;
    const cardClasses = new Set(unselectedCard.className.split(' '));

    expect(
      surfaceClassName.split(' ').every((cls) => cardClasses.has(cls)),
    ).toBe(true);
  });

  it('renders description text when provided', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='a'
      />,
    );

    expect(screen.getByText('With description').textContent).toBe(
      'With description',
    );
  });

  it('uses the label as the accessible radio name when a description is present', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='a'
      />,
    );

    const radio = screen.getByRole<HTMLInputElement>('radio', {
      name: 'Option C',
    });
    const descriptionId = radio.getAttribute('aria-describedby');

    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(descriptionId ?? '')?.textContent).toBe(
      'With description',
    );
  });

  it.each([
    { container: [], layout: undefined, option: [] },
    { container: [], layout: 'column', option: [] },
    {
      container: [styles.grid],
      layout: 'grid',
      option: [styles.gridOption],
    },
    { container: [styles.list], layout: 'list', option: [styles.listOption] },
  ] as const)(
    'lays the options out for the layout $layout',
    ({ container, layout, option }) => {
      render(
        <RadioOptionGroup
          layout={layout}
          name='group'
          onChange={vi.fn()}
          options={[...options]}
          value='a'
        />,
      );

      expect(screen.getByRole('radiogroup').className).toBe(
        stylex.props(styles.container, ...container).className,
      );
      expect(
        screen
          .getByRole('radio', { name: 'Option B' })
          .className.split(' ')
          .includes(stylex.props(styles.listRadio).className ?? ''),
      ).toBe(layout === 'list');
      expect(
        screen.getByRole('radio', { name: 'Option B' }).closest('label')
          ?.className,
      ).toBe(stylex.props(styles.option, ...option).className);
    },
  );

  it('draws a clearer ring in a plain list', () => {
    render(
      <RadioOptionGroup
        layout='list'
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='a'
      />,
    );
    const [chosen, other] = screen.getAllByRole('radio');

    expect(chosen?.className).toBe(
      stylex.props(
        styles.radio,
        styles.listRadio,
        styles.radioChecked,
        styles.listRadioChecked,
      ).className,
    );
    expect(other?.className).toBe(
      stylex.props(styles.radio, styles.listRadio).className,
    );
  });

  it('makes the circle and its margins as high as one line of the label', () => {
    render(
      <RadioOptionGroup
        name='group'
        onChange={vi.fn()}
        options={[...options]}
        value='a'
      />,
    );

    const circle = screen.getByRole('radio', { name: 'Option C' }).className;
    const text = screen.getByText('Option C').parentElement?.className;
    const readText = (property: string) =>
      readStylexDeclaration({ className: text, property, rules });

    expect(readText('font-size')).toBeDefined();
    expect(readText('line-height')).toBeDefined();
    expect(
      readStylexDeclaration({
        className: circle,
        property: 'margin-block',
        rules,
      })?.replaceAll(' ', ''),
    ).toBe(
      `calc((${readText('font-size')}*${readText('line-height')}-16px)/2)`,
    );
  });
});
