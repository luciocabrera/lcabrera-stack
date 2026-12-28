// @vitest-environment jsdom

import type { RefObject } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createContext, createRef, use } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type {
  ColorFieldDef,
  FormHandle,
  FormMode,
} from '#ui/components/Form/Form.types';

import { Form } from '#ui/components/Form/Form.component';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

type RenderFieldArgs = Partial<ColorFieldDef<Values>> & {
  readonly color?: string;
  readonly formRef?: RefObject<FormHandle<Values> | null>;
  readonly mode?: FormMode;
};

type Values = {
  readonly color: string;
};

const OPTIONS = [
  { label: 'Green', value: '#2f855a' },
  { description: 'Used by someone else', label: 'Sun', value: '#fffde7' },
];

const FieldContext = createContext<RenderFieldArgs>({});

const Page = () => {
  const { color, formRef, mode = 'edit', ...field } = use(FieldContext);

  return (
    <Form<Values>
      fields={[
        {
          accessor: 'color',
          label: 'Agenda color',
          options: OPTIONS,
          type: 'color',
          ...field,
        },
      ]}
      initialValues={{ color }}
      mode={mode}
      ref={formRef}
    />
  );
};

const Stub = createRoutesStub([{ Component: Page, path: '/' }]);

const createTree = (args: RenderFieldArgs) => (
  <FieldContext value={args}>
    <Stub />
  </FieldContext>
);

const renderField = (args: RenderFieldArgs = {}) => render(createTree(args));

const readChoices = () =>
  screen
    .getAllByRole<HTMLInputElement>('radio')
    .map(({ checked, labels, value }) => [
      labels?.[0]?.textContent,
      value,
      checked,
    ]);

const getChooser = () =>
  screen.getByLabelText<HTMLInputElement>('Another color');

const readPosted = (container: HTMLElement) => {
  const form = container.querySelector('form') ?? undefined;

  return new FormData(form).getAll('color');
};

const getPreview = (container: HTMLElement) =>
  [...container.querySelectorAll('[aria-hidden]')].find(
    (element) => element.closest('[role="radiogroup"]') === null,
  );

afterEach(cleanup);

describe('ColorField', () => {
  it('offers no colour and the palette by name, in a group named after the field', () => {
    renderField({ color: '#2f855a' });

    expect(
      screen.getByRole('radiogroup', { name: 'Agenda color' }),
    ).toBeTruthy();
    expect(readChoices()).toEqual([
      ['No color', '', false],
      ['Green', '#2f855a', true],
      ['SunUsed by someone else', '#fffde7', false],
    ]);
    expect(
      screen.getByRole('radio', {
        description: 'Used by someone else',
        name: 'Sun',
      }),
    ).toBeTruthy();
    expect(screen.queryByLabelText('Another color')).toBeNull();
  });

  it('chooses no colour when there is no value', () => {
    const { container } = renderField();

    expect(readChoices()[0]).toEqual(['No color', '', true]);
    expect(getPreview(container)).toBeUndefined();
    expect(readPosted(container)).toEqual(['']);
  });

  it('goes back to no colour when the form empties its value', () => {
    const formRef = createRef<FormHandle<Values>>();
    const { container } = renderField({ color: '#2f855a', formRef });

    act(() => {
      formRef.current?.setValues({ color: undefined });
    });

    expect(readPosted(container)).toEqual(['']);
    expect(readChoices()).toHaveLength(3);
  });

  it('leaves out no colour when the field is required', () => {
    renderField({ clientValidation: { required: true } });

    expect(readChoices().map(([label]) => label)).toEqual([
      'Green',
      'SunUsed by someone else',
    ]);
    expect(screen.getByRole('radiogroup').getAttribute('aria-required')).toBe(
      'true',
    );
  });

  it('is not marked as required otherwise', () => {
    renderField();

    expect(screen.getByRole('radiogroup').hasAttribute('aria-required')).toBe(
      false,
    );
  });

  it('posts the chosen colour and shows it under readable text', () => {
    const { container } = renderField({ color: '#2f855a' });

    fireEvent.click(screen.getByRole('radio', { name: 'Sun' }));

    expect(readPosted(container)).toEqual(['#fffde7']);
    expect(getPreview(container)?.textContent).toBe('Sun');
    expect(getPreview(container)?.getAttribute('style')).toContain('#000000');
    expect(getPreview(container)?.getAttribute('style')).toContain('#fffde7');
  });

  it('draws the preview text it is given', () => {
    const { container } = renderField({
      color: '#2f855a',
      previewText: 'Robin',
    });

    expect(getPreview(container)?.textContent).toBe('Robin');
  });

  it('finds a palette colour whatever its letter case', () => {
    const { container } = renderField({ color: '#2F855A' });

    expect(readChoices()).toHaveLength(3);
    expect(readChoices()[1]).toEqual(['Green', '#2f855a', true]);
    expect(readPosted(container)).toEqual(['#2f855a']);
  });

  it('keeps a value outside the palette as one more choice', () => {
    const { container } = renderField({ color: '#123456' });
    const own = ['Own color#123456', '#123456'];

    expect(readChoices()[3]).toEqual([...own, true]);
    expect(getPreview(container)?.textContent).toBe('Own color');

    fireEvent.click(screen.getByRole('radio', { name: 'No color' }));

    expect(readChoices()[3]).toEqual([...own, false]);

    fireEvent.click(screen.getByRole('radio', { name: 'Own color' }));

    expect(readPosted(container)).toEqual(['#123456']);
  });

  it('takes another colour from the browser and offers it as a choice', () => {
    const { container } = renderField({
      color: '#2f855a',
      hasCustomColor: true,
    });

    expect(getChooser().value).toBe('#2f855a');

    fireEvent.change(getChooser(), { target: { value: '#1a1a1a' } });

    expect(readChoices()[3]).toEqual(['Own color#1a1a1a', '#1a1a1a', true]);
    expect(readPosted(container)).toEqual(['#1a1a1a']);
    expect(getPreview(container)?.getAttribute('style')).toContain('#ffffff');
  });

  it('takes a palette colour picked in the browser as that colour', () => {
    renderField({ hasCustomColor: true });

    fireEvent.change(getChooser(), { target: { value: '#2f855a' } });

    expect(readChoices()).toHaveLength(3);
    expect(readChoices()[1]).toEqual(['Green', '#2f855a', true]);
  });

  it('keeps a choice made before hydration, and enables the chooser after it', async () => {
    const tree = createTree({ color: '#2f855a', hasCustomColor: true });
    const container = renderServerMarkup(tree);

    expect(getChooser().disabled).toBe(true);

    screen.getByRole<HTMLInputElement>('radio', { name: 'Sun' }).checked = true;

    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(readChoices()[2]).toEqual([
      'SunUsed by someone else',
      '#fffde7',
      true,
    ]);
    expect(getPreview(container)?.textContent).toBe('Sun');
    expect(getChooser().disabled).toBe(false);
    unmount();
  });

  it('disables every control when the field is disabled', () => {
    const { container } = renderField({ disabled: true, hasCustomColor: true });

    expect(container.querySelector('fieldset')?.disabled).toBe(true);
  });

  it('takes its texts from the translations', () => {
    render(
      <TranslationsProvider
        translations={{
          form: {
            anotherColor: 'Otro color',
            noColor: 'Sin color',
            ownColor: 'Color propio',
          },
        }}
      >
        {createTree({ color: '#123456', hasCustomColor: true })}
      </TranslationsProvider>,
    );

    expect(readChoices().map(([label]) => label)).toEqual([
      'Sin color',
      'Green',
      'SunUsed by someone else',
      'Color propio#123456',
    ]);
    expect(screen.getByLabelText('Otro color')).toBeTruthy();
  });

  it.each([
    { color: '#2F855A', shown: 'Green' },
    { color: '#123456', shown: '#123456' },
  ])('shows $color as $shown in view mode', ({ color, shown }) => {
    const { container } = renderField({ color, mode: 'view' });
    const value = container.querySelector('p');

    expect(value?.textContent).toBe(` ${shown}`);
    expect(value?.querySelector('span')?.getAttribute('style')).toContain(
      color,
    );
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('shows a dash without a swatch for no colour in view mode', () => {
    const { container } = renderField({ mode: 'view' });

    const value = container.querySelector('p');

    expect(value?.textContent).toBe('—');
    expect(value?.childElementCount).toBe(0);
  });
});
