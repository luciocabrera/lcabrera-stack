// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { colors } from '#ui/design-system/tokens/colors.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import type { FieldNode, FormMode } from './Form.types';

import { Form } from './Form.component';

type Values = Record<string, unknown>;

const PATHS = [
  'Form/fields/ColorField/ColorField.stylex.ts',
  'Form/fields/formInput.stylex.ts',
  'RadioOptionGroup/RadioOptionGroup.stylex.ts',
  'Tag/Tag.stylex.ts',
  'VirtualSelect/VirtualSelectTrigger/VirtualSelectTrigger.stylex.ts',
] as const;

const sources = import.meta.glob<string>('/src/components/**/*.stylex.ts', {
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules(
  await Promise.all(
    PATHS.map(async (path) => ({
      path: `components/${path}`,
      source: (await sources[`/src/components/${path}`]?.()) ?? '',
    })),
  ),
);

const OPTIONS = [
  { description: 'The first one', label: 'Alpha', value: 'alpha' },
  { label: 'Bravo', value: 'bravo' },
] as const;

const INITIAL_VALUES = {
  amount: 12,
  code: 'A1',
  colors: ['alpha'],
  country: 'alpha',
  day: '2026-01-02',
  note: 'Text',
  price: 3,
  tint: '#112233',
  way: 'alpha',
};

const buildFields = (isDisabled: boolean): readonly FieldNode<Values>[] => [
  { accessor: 'code', disabled: isDisabled, label: 'Code', type: 'text' },
  { accessor: 'note', disabled: isDisabled, label: 'Note', type: 'textarea' },
  { accessor: 'amount', disabled: isDisabled, label: 'Amount', type: 'number' },
  {
    accessor: 'price',
    currency: 'EUR',
    disabled: isDisabled,
    label: 'Price',
    type: 'currency',
  },
  { accessor: 'day', disabled: isDisabled, label: 'Day', type: 'date' },
  {
    accessor: 'way',
    disabled: isDisabled,
    label: 'Way',
    options: OPTIONS,
    type: 'radio',
  },
  {
    accessor: 'country',
    disabled: isDisabled,
    label: 'Country',
    options: OPTIONS,
    type: 'select',
  },
  {
    accessor: 'empty',
    disabled: isDisabled,
    label: 'Empty',
    options: OPTIONS,
    placeholder: 'Pick one',
    type: 'select',
  },
  {
    accessor: 'colors',
    disabled: isDisabled,
    label: 'Colors',
    mode: 'multi',
    options: OPTIONS,
    type: 'select',
  },
  {
    accessor: 'tint',
    disabled: isDisabled,
    hasCustomColor: true,
    label: 'Tint',
    options: [{ label: 'Red', value: '#ff0000' }],
    type: 'color',
  },
];

type ReadColorsArgs = {
  readonly element: Element | null | undefined;
  readonly pseudo?: string;
};

type RenderFormArgs = {
  readonly isDisabled: boolean;
  readonly mode?: FormMode;
};

const renderForm = ({ isDisabled, mode = 'edit' }: RenderFormArgs) => {
  const form = (
    <Form<Values>
      fields={buildFields(isDisabled)}
      initialValues={INITIAL_VALUES}
      mode={mode}
    />
  );
  const Stub = createRoutesStub([{ Component: () => form, path: '/' }]);

  return render(<Stub />);
};

const readColors = ({ element, pseudo = '' }: ReadColorsArgs) =>
  ['background-color', 'border-color', 'color', 'cursor'].map((property) =>
    readStylexDeclaration({
      className: element?.className,
      property,
      pseudo,
      rules,
    }),
  );

const readColor = (text: string) =>
  readStylexDeclaration({
    className: screen.getByText(text).className,
    property: 'color',
    rules,
  });

const triggerOf = (accessor: 'colors' | 'country') =>
  document
    .querySelector(`input[type="hidden"][name="${CSS.escape(accessor)}"]`)
    ?.parentElement?.querySelector('[aria-haspopup="listbox"]');

const MUTED_BOX = [
  String(colors.disabled),
  String(colors.disabledText),
] as const;
const MUTED = String(colors.textTertiary);

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect() {}

      public observe() {}

      public unobserve() {}
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

describe('a Form field disabled in edit mode', () => {
  it.each(['Code', 'Note', 'Amount', 'Price', 'Day'])(
    'mutes the text, border and fill of %s',
    (label) => {
      renderForm({ isDisabled: true });
      const control = screen.getByLabelText<HTMLInputElement>(label);

      expect(control.disabled).toBe(true);
      expect(
        readColors({ element: control, pseudo: ':disabled' }),
      ).toStrictEqual([...MUTED_BOX, MUTED, 'not-allowed']);
    },
  );

  it.each(['Alpha', 'Bravo'])('mutes the radio card %s', (name) => {
    renderForm({ isDisabled: true });
    const radio = screen.getByRole<HTMLInputElement>('radio', { name });

    expect(radio.disabled).toBe(true);
    expect(readColors({ element: radio.closest('label') })).toStrictEqual([
      ...MUTED_BOX,
      undefined,
      'not-allowed',
    ]);
    expect(
      readStylexDeclaration({
        className: radio.closest('label')?.className,
        property: 'background-color',
        pseudo: ':hover',
        rules,
      }),
    ).toBeUndefined();
    expect(readColor(name === 'Alpha' ? 'The first one' : name)).toBe(MUTED);
  });

  it('keeps the chosen radio card apart by its dot', () => {
    renderForm({ isDisabled: true });

    expect(
      ['Alpha', 'Bravo'].map(
        (name) =>
          readColors({ element: screen.getByRole('radio', { name }) })[0],
      ),
    ).toStrictEqual([MUTED, String(colors.disabled)]);
  });

  it('mutes a select, chosen or empty, without the shimmer of a loading one', () => {
    const { container } = renderForm({ isDisabled: true });

    expect(readColors({ element: triggerOf('country') })).toStrictEqual([
      ...MUTED_BOX,
      undefined,
      'not-allowed',
    ]);
    expect(
      readColors({ element: triggerOf('colors') }).slice(0, 2),
    ).toStrictEqual(MUTED_BOX);
    expect(readColor('Pick one')).toBe(MUTED);
    expect(container.querySelector('div[aria-hidden="true"]')).toBeNull();
  });

  it('mutes the values of a multi select', () => {
    renderForm({ isDisabled: true });
    const tag = triggerOf('colors')?.firstElementChild;

    expect(readColors({ element: tag }).slice(0, 2)).toStrictEqual([
      'transparent',
      String(colors.disabledText),
    ]);
    expect(readColors({ element: tag?.firstElementChild })[2]).toBe(MUTED);
  });

  it('offers no button that takes a value off a multi select', () => {
    renderForm({ isDisabled: true });

    expect(screen.queryByRole('button', { name: /Alpha/u })).toBeNull();
  });

  it('mutes and disables the button for another color', () => {
    renderForm({ isDisabled: true });
    const chooser = document.querySelector<HTMLInputElement>(
      'input[type="color"]',
    );

    expect(chooser?.disabled).toBe(true);
    expect(readColors({ element: chooser })[1]).toBe(
      String(colors.disabledText),
    );
    expect(
      readColors({ element: chooser?.parentElement }).slice(2),
    ).toStrictEqual([MUTED, 'not-allowed']);
  });
});

describe('the same fields when they can be changed', () => {
  it('keep their own colors', () => {
    renderForm({ isDisabled: false });
    const muted = new Set<string | undefined>([...MUTED_BOX, MUTED]);
    const chooser = document.querySelector<HTMLInputElement>(
      'input[type="color"]',
    );
    const controls = [
      ...screen.getAllByRole('radio'),
      ...screen.getAllByRole('radio').map((radio) => radio.closest('label')),
      triggerOf('country'),
      triggerOf('colors'),
      triggerOf('colors')?.firstElementChild,
      triggerOf('colors')?.firstElementChild?.firstElementChild,
      screen.getByText('Pick one'),
      screen.getByText('The first one'),
      screen.getByText('Bravo'),
      chooser,
      chooser?.parentElement,
    ];

    expect(
      controls
        .flatMap((control) => readColors({ element: control }))
        .some((value) => muted.has(value)),
    ).toBe(false);
    expect(chooser?.disabled).toBe(false);
  });

  it('let a value be taken off a multi select', () => {
    renderForm({ isDisabled: false });

    fireEvent.click(screen.getByRole('button', { name: /remove/iu }));

    expect(document.querySelector('[name="colors"]')).toBeNull();
  });

  it('show plain text in view mode, disabled or not', () => {
    const { container, unmount } = renderForm({
      isDisabled: true,
      mode: 'view',
    });
    const disabledMarkup = container.textContent;

    unmount();

    expect(
      renderForm({ isDisabled: false, mode: 'view' }).container.textContent,
    ).toBe(disabledMarkup);
    expect(screen.queryByRole('radio')).toBeNull();
  });
});
