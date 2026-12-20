import { describe, expect, it } from 'vite-plus/test';

import type { LeafFieldDef } from '#ui/components/Form/Form.types';

import { getInitialFormMetaState } from './getInitialFormMetaState.util';

type Values = {
  readonly name: string;
};

const fields: readonly LeafFieldDef<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

describe('getInitialFormMetaState', () => {
  it('resolves the submission default', () => {
    const state = getInitialFormMetaState<Values>({
      cancelLabel: 'Cancel',
      cancelTo: '/users',
      fields,
      formId: ':r1:',
      leafFields: fields,
      mode: 'create',
      submitLabel: 'Accept',
    });

    expect(state).toEqual({
      cancelLabel: 'Cancel',
      cancelTo: '/users',
      fields,
      formId: ':r1:',
      isSubmitting: false,
      leafFields: fields,
      mode: 'create',
      submission: 'navigation',
      submitLabel: 'Accept',
    });
  });

  it('keeps explicitly provided config over the defaults', () => {
    const state = getInitialFormMetaState<Values>({
      cancelLabel: 'Back',
      cancelTo: '/users',
      fields,
      formId: ':r1:',
      leafFields: fields,
      mode: 'edit',
      submission: 'fetcher',
      submitLabel: 'Save',
    });

    expect(state.cancelLabel).toBe('Back');
    expect(state.submission).toBe('fetcher');
    expect(state.submitLabel).toBe('Save');
  });
});
