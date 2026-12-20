// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { findFieldControl } from './findFieldControl.util';

type RadiosProps = { readonly checked?: string };

const FIELD_ID = '_r_1_';

const Radios = ({ checked }: RadiosProps) => (
  <>
    <input type='radio' />
    <div aria-labelledby={`${FIELD_ID}-label`} role='radiogroup'>
      {['a', 'b'].map((value) => (
        <input
          aria-label={value}
          defaultChecked={value === checked}
          key={value}
          name='group'
          type='radio'
        />
      ))}
    </div>
  </>
);

afterEach(cleanup);

describe('findFieldControl', () => {
  it('finds the control that carries the field id', () => {
    render(<input id={FIELD_ID} />);

    expect(findFieldControl(FIELD_ID)).toBe(screen.getByRole('textbox'));
  });

  it('finds the chosen option of a radio group', () => {
    render(<Radios checked='b' />);

    expect(findFieldControl(FIELD_ID)).toBe(
      screen.getByRole('radio', { name: 'b' }),
    );
  });

  it('finds the first option of a radio group without a choice', () => {
    render(<Radios />);

    expect(findFieldControl(FIELD_ID)).toBe(
      screen.getByRole('radio', { name: 'a' }),
    );
  });

  it('finds nothing when no control carries the field id', () => {
    render(<input />);

    expect(findFieldControl(FIELD_ID)).toBeNull();
  });
});
