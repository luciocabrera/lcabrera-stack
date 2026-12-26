import { describe, expectTypeOf, it } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form';

import type { TextFieldDef } from './Form.types';

type BodyField<TType extends string, TExtra> = TExtra & {
  readonly accessor: 'body';
  readonly label: string;
  readonly type: TType;
};

type EachSingleLineField<TProp extends 'maxRows' | 'rows'> =
  TProp extends unknown
    ? 'email' | 'password' | 'tel' | 'text' extends infer TType extends string
      ? TType extends unknown
        ? BodyField<TType, Readonly<Record<TProp, number>>>
        : never
      : never
    : never;

type IsFieldNode<TField> = TField extends FieldNode<Values> ? true : false;

type Values = { readonly body: string };

describe('TextFieldDef', () => {
  it('takes rows and maxRows on a textarea field', () => {
    expectTypeOf<
      BodyField<'textarea', { readonly maxRows: 30; readonly rows: 12 }>
    >().toExtend<FieldNode<Values>>();
  });

  it('takes rows and maxRows only as numbers', () => {
    expectTypeOf<BodyField<'textarea', { readonly rows: '12' }>>().not.toExtend<
      TextFieldDef<Values>
    >();
    expectTypeOf<
      BodyField<'textarea', { readonly maxRows: '30' }>
    >().not.toExtend<TextFieldDef<Values>>();
  });

  it('takes a tel field', () => {
    expectTypeOf<BodyField<'tel', { readonly autoComplete: 'tel' }>>().toExtend<
      FieldNode<Values>
    >();
  });

  it('takes inputMode only as a keyboard the platform names', () => {
    expectTypeOf<
      BodyField<'text', { readonly inputMode: 'numeric' }>
    >().toExtend<TextFieldDef<Values>>();
    expectTypeOf<
      BodyField<'text', { readonly inputMode: 'digits' }>
    >().not.toExtend<TextFieldDef<Values>>();
  });

  it('refuses rows and maxRows on every single-line field', () => {
    expectTypeOf<
      IsFieldNode<EachSingleLineField<'maxRows' | 'rows'>>
    >().toEqualTypeOf<false>();
  });
});
