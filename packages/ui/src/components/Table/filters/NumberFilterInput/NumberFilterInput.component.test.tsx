// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { NumberFilter } from '#ui/types/filterOperators.types';

import { NumberFilterInput } from './NumberFilterInput.component';
import { styles } from './NumberFilterInput.stylex';

const VALID_CLASS = stylex.props(styles.input).className;
const INVALID_CLASS = stylex.props(styles.input, styles.invalid).className;

const { useGetDeclaredColumnMock, useGetTableLocaleMock } = vi.hoisted(() => ({
  useGetDeclaredColumnMock: vi.fn(),
  useGetTableLocaleMock: vi.fn(),
}));

vi.mock(
  '#ui/components/Table/contexts/TableConfig/columns/selectors/useGetDeclaredColumn.hook',
  () => ({ useGetDeclaredColumn: useGetDeclaredColumnMock }),
);

vi.mock(
  '#ui/components/Table/contexts/TableConfig/meta/selectors/useGetTableLocale.hook',
  () => ({ useGetTableLocale: useGetTableLocaleMock }),
);

type Row = { readonly amount: number };

beforeEach(() => {
  useGetDeclaredColumnMock.mockReturnValue(undefined);
  useGetTableLocaleMock.mockReturnValue('en-US');
});

afterEach(cleanup);

describe('NumberFilterInput', () => {
  it('renders a single number input for a non-between operator', () => {
    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={undefined}
        onChange={vi.fn()}
        operator='equals'
      />,
    );

    const inputs = screen.getAllByRole<HTMLInputElement>('textbox');
    expect(inputs).toHaveLength(1);
    expect(inputs[0]?.placeholder).toBe('Enter number...');
  });

  it('parses a typed entry into a number and emits it with the operator', () => {
    const onChange = vi.fn();

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={undefined}
        onChange={onChange}
        operator='greaterThan'
      />,
    );

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '25' },
    });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'greaterThan',
      type: 'number',
      value: 25,
    });
  });

  it('emits an undefined value when a single input is cleared', () => {
    const filter: NumberFilter = {
      operator: 'equals',
      type: 'number',
      value: 7,
    };
    const onChange = vi.fn();

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={filter}
        onChange={onChange}
        operator='equals'
      />,
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'equals',
      type: 'number',
      value: undefined,
    });
  });

  it('renders Min and Max inputs seeded from a between filter', () => {
    const filter: NumberFilter = {
      operator: 'between',
      type: 'number',
      value: 10,
      value2: 20,
    };

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={filter}
        onChange={vi.fn()}
        operator='between'
      />,
    );

    const [min, max] = screen.getAllByRole<HTMLInputElement>('textbox');
    expect(min?.value).toBe('10');
    expect(max?.value).toBe('20');
    expect(screen.getByText('to')).not.toBeNull();
  });

  it('carries the existing lower bound when only the upper bound changes', () => {
    const filter: NumberFilter = {
      operator: 'between',
      type: 'number',
      value: 10,
      value2: 20,
    };
    const onChange = vi.fn();

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={filter}
        onChange={onChange}
        operator='between'
      />,
    );

    const max = screen.getByPlaceholderText('Max');
    fireEvent.change(max, { target: { value: '30' } });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'between',
      type: 'number',
      value: 10,
      value2: 30,
    });
  });

  it('drops the upper bound to undefined when the Max input is cleared', () => {
    const filter: NumberFilter = {
      operator: 'between',
      type: 'number',
      value: 10,
      value2: 20,
    };
    const onChange = vi.fn();

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={filter}
        onChange={onChange}
        operator='between'
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('Max'), {
      target: { value: '' },
    });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'between',
      type: 'number',
      value: 10,
      value2: undefined,
    });
  });

  it.each([
    { locale: 'es-ES', text: '45,5' },
    { locale: 'nl-NL', text: '45,5' },
    { locale: 'en-US', text: '45.5' },
  ])('filters by 45.5 when $text is typed in $locale', ({ locale, text }) => {
    useGetTableLocaleMock.mockReturnValue(locale);
    const onChange = vi.fn();

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={undefined}
        onChange={onChange}
        operator='equals'
      />,
    );

    const input = screen.getByRole<HTMLInputElement>('textbox');
    fireEvent.change(input, { target: { value: text } });

    expect(onChange.mock.calls).toStrictEqual([
      [{ operator: 'equals', type: 'number', value: 45.5 }],
    ]);
    expect(input.value).toBe(text);
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(input.getAttribute('aria-describedby')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it.each([
    {
      column: {
        dataType: 'currency',
        format: { currency: { locale: 'es-ES' } },
      },
      expected: '1,5',
      reads: 'its currency locale',
    },
    {
      column: { dataType: 'number', format: { number: { locale: 'es-ES' } } },
      expected: '1,5',
      reads: 'its number locale',
    },
    {
      column: {
        dataType: 'number',
        format: { currency: { locale: 'es-ES' } },
      },
      expected: '1.5',
      reads: 'the table locale over an unused currency locale',
    },
  ])('follows a column: $reads', ({ column, expected }) => {
    useGetDeclaredColumnMock.mockReturnValue(column);

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={{ operator: 'equals', type: 'number', value: 1.5 }}
        onChange={vi.fn()}
        operator='equals'
      />,
    );

    expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe(expected);
    expect(useGetDeclaredColumnMock).toHaveBeenCalledWith('amount');
  });

  it.each(['', 'not a locale'])(
    'reads the table locale when the column declares %j, as its cells do',
    (locale) => {
      useGetTableLocaleMock.mockReturnValue('es-ES');
      useGetDeclaredColumnMock.mockReturnValue({
        dataType: 'number',
        format: { number: { locale } },
      });

      render(
        <NumberFilterInput<Row>
          columnKey='amount'
          filter={{ operator: 'equals', type: 'number', value: 1.5 }}
          onChange={vi.fn()}
          operator='equals'
        />,
      );

      expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('1,5');
    },
  );

  it('shows the bounds of a saved filter with the decimal mark of the locale', () => {
    useGetTableLocaleMock.mockReturnValue('es-ES');
    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={{
          operator: 'between',
          type: 'number',
          value: 1.5,
          value2: 2.5,
        }}
        onChange={vi.fn()}
        operator='between'
      />,
    );

    expect(
      screen
        .getAllByRole<HTMLInputElement>('textbox')
        .map(({ value }) => value),
    ).toEqual(['1,5', '2,5']);
  });

  it('says so and filters by nothing when the text is not a number', () => {
    const onChange = vi.fn();

    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={{ operator: 'equals', type: 'number', value: 7 }}
        onChange={onChange}
        operator='equals'
      />,
    );

    const input = screen.getByRole<HTMLInputElement>('textbox');
    fireEvent.change(input, { target: { value: '45,5' } });

    expect(onChange).toHaveBeenCalledWith({
      operator: 'equals',
      type: 'number',
      value: undefined,
    });
    expect(input.value).toBe('45,5');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('Not a number.');
    expect(input.getAttribute('aria-describedby')).toBe(
      screen.getByRole('alert').id,
    );
  });

  it.each([
    { bounds: ['invalid', 'valid'], placeholder: 'Min' },
    { bounds: ['valid', 'invalid'], placeholder: 'Max' },
  ])(
    'marks only the $placeholder bound of a range when it is not a number',
    ({ bounds, placeholder }) => {
      render(
        <NumberFilterInput<Row>
          columnKey='amount'
          filter={{ operator: 'between', type: 'number', value: 1, value2: 2 }}
          onChange={vi.fn()}
          operator='between'
        />,
      );

      fireEvent.change(screen.getByPlaceholderText(placeholder), {
        target: { value: 'abc' },
      });

      const errorId = screen.getByRole('alert').id;
      const stateByBound = {
        invalid: ['true', errorId, INVALID_CLASS],
        valid: ['false', null, VALID_CLASS],
      };

      expect(
        screen
          .getAllByRole('textbox')
          .map((input) => [
            input.getAttribute('aria-invalid'),
            input.getAttribute('aria-describedby'),
            input.className,
          ]),
      ).toEqual(
        bounds.map(
          (bound) => stateByBound[bound === 'valid' ? 'valid' : 'invalid'],
        ),
      );
      expect(INVALID_CLASS).not.toBe(VALID_CLASS);
    },
  );

  it('keeps the one-time-code hint and the password manager attributes on both ends of a range', () => {
    render(
      <NumberFilterInput<Row>
        columnKey='amount'
        filter={undefined}
        onChange={vi.fn()}
        operator='between'
      />,
    );

    const inputs = screen.getAllByRole<HTMLInputElement>('textbox');

    expect(inputs).toHaveLength(2);
    for (const input of inputs) {
      expect({
        autocomplete: input.getAttribute('autocomplete'),
        dataset: Object.fromEntries(Object.entries(input.dataset)),
      }).toStrictEqual({
        autocomplete: 'one-time-code',
        dataset: {
          '1pIgnore': 'true',
          bwignore: 'true',
          formType: 'other',
          lpignore: 'true',
        },
      });
    }
  });
});
