// @vitest-environment jsdom

import type { StyleXStyles } from '@stylexjs/stylex';
import type { AriaAttributes, ReactElement } from 'react';

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { Checkbox } from '#ui/components/Checkbox';
import { styles as checkboxStyles } from '#ui/components/Checkbox/Checkbox.stylex';
import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { Textarea } from '#ui/components/Textarea';
import { TextInput } from '#ui/components/TextInput';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

type ControlCase = {
  readonly invalidStyle: StyleXStyles;
  readonly name: string;
  readonly renderControl: (props: ControlProps) => ReactElement;
  readonly role: 'checkbox' | 'textbox';
};

type ControlProps = {
  readonly 'aria-invalid'?: AriaAttributes['aria-invalid'];
  readonly customStylex?: StyleXStyles;
};

const overrides = stylex.create({
  border: { borderColor: 'rebeccapurple' },
});

const CONTROLS: readonly ControlCase[] = [
  {
    invalidStyle: formInputStyles.invalid,
    name: 'TextInput',
    renderControl: (props) => <TextInput aria-label='Title' {...props} />,
    role: 'textbox',
  },
  {
    invalidStyle: formInputStyles.invalid,
    name: 'Textarea',
    renderControl: (props) => <Textarea aria-label='Body' {...props} />,
    role: 'textbox',
  },
  {
    invalidStyle: checkboxStyles.inputInvalid,
    name: 'Checkbox',
    renderControl: (props) => (
      <Checkbox aria-label='Agree' isChecked={false} {...props} />
    ),
    role: 'checkbox',
  },
];

const INVALID_VALUES = [true, 'true'] as const;
const VALID_VALUES = [undefined, false, 'false'] as const;

afterEach(cleanup);

describe.each(CONTROLS)(
  'an invalid $name',
  ({ invalidStyle, renderControl, role }) => {
    it.each(INVALID_VALUES)(
      'draws the invalid border for aria-invalid=%s',
      (value) => {
        render(renderControl({ 'aria-invalid': value }));

        expect(
          hasStylexStyle({
            element: screen.getByRole(role),
            style: invalidStyle,
          }),
        ).toBe(true);
      },
    );

    it.each(VALID_VALUES)(
      'keeps the plain border for aria-invalid=%s',
      (value) => {
        render(renderControl({ 'aria-invalid': value }));

        expect(
          hasStylexStyle({
            element: screen.getByRole(role),
            style: invalidStyle,
          }),
        ).toBe(false);
      },
    );

    it('lets customStylex override the invalid border', () => {
      render(
        renderControl({ 'aria-invalid': true, customStylex: overrides.border }),
      );

      const element = screen.getByRole(role);

      expect(hasStylexStyle({ element, style: overrides.border })).toBe(true);
      expect(hasStylexStyle({ element, style: invalidStyle })).toBe(false);
    });
  },
);
