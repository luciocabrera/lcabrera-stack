import { describe, expectTypeOf, it } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form';

import type { TextFieldDef } from './Form.types';

type SingleLineField<
  TType extends 'email' | 'password' | 'text',
  TProp extends 'maxRows' | 'rows',
> = Readonly<Record<TProp, number>> & {
  readonly accessor: 'body';
  readonly label: string;
  readonly type: TType;
};

type Values = { readonly body: string };

describe('TextFieldDef', () => {
  it('takes rows and maxRows on a textarea field', () => {
    expectTypeOf<{
      readonly accessor: 'body';
      readonly label: string;
      readonly maxRows: 30;
      readonly rows: 12;
      readonly type: 'textarea';
    }>().toExtend<FieldNode<Values>>();
  });

  it('takes rows and maxRows only as numbers', () => {
    expectTypeOf<{
      readonly accessor: 'body';
      readonly label: string;
      readonly rows: '12';
      readonly type: 'textarea';
    }>().not.toExtend<TextFieldDef<Values>>();
    expectTypeOf<{
      readonly accessor: 'body';
      readonly label: string;
      readonly maxRows: '30';
      readonly type: 'textarea';
    }>().not.toExtend<TextFieldDef<Values>>();
  });

  it('refuses rows and maxRows on a single-line field', () => {
    expectTypeOf<SingleLineField<'email', 'rows'>>().not.toExtend<
      FieldNode<Values>
    >();
    expectTypeOf<SingleLineField<'email', 'maxRows'>>().not.toExtend<
      FieldNode<Values>
    >();
    expectTypeOf<SingleLineField<'password', 'rows'>>().not.toExtend<
      FieldNode<Values>
    >();
    expectTypeOf<SingleLineField<'password', 'maxRows'>>().not.toExtend<
      FieldNode<Values>
    >();
    expectTypeOf<SingleLineField<'text', 'rows'>>().not.toExtend<
      FieldNode<Values>
    >();
    expectTypeOf<SingleLineField<'text', 'maxRows'>>().not.toExtend<
      FieldNode<Values>
    >();
  });
});
