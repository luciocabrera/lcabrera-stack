import { describe, expect, it } from 'vite-plus/test';

import type {
  FormFooterAction,
  LeafFieldDef,
} from '#ui/components/Form/Form.types';

import { getInitialFormMetaState } from './getInitialFormMetaState.util';

type Values = {
  readonly name: string;
};

const fields: readonly LeafFieldDef<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const preview: FormFooterAction<Values> = {
  label: 'Preview',
  onClick: () => undefined,
};

describe('getInitialFormMetaState', () => {
  it('resolves the submission default', () => {
    const state = getInitialFormMetaState<Values>({
      cancelLabel: 'Cancel',
      cancelTo: '/users',
      fields,
      formId: ':r1:',
      leafFields: fields,
      mode: 'create',
      shouldAskBeforeLeaving: true,
      submitLabel: 'Accept',
    });

    expect(state).toEqual({
      cancelLabel: 'Cancel',
      cancelTo: '/users',
      fields,
      footerActions: [],
      formId: ':r1:',
      hasSubmit: true,
      isLeaveAllowed: false,
      isSubmitting: false,
      leafFields: fields,
      mode: 'create',
      shouldAskBeforeLeaving: true,
      submission: 'navigation',
      submitLabel: 'Accept',
    });
  });

  it('keeps explicitly provided config over the defaults', () => {
    const state = getInitialFormMetaState<Values>({
      cancelLabel: 'Back',
      cancelTo: '/users',
      fields,
      footerActions: [preview],
      formId: ':r1:',
      hasSubmit: false,
      leafFields: fields,
      mode: 'edit',
      shouldAskBeforeLeaving: false,
      submission: 'fetcher',
      submitLabel: 'Save',
    });

    expect(state.cancelLabel).toBe('Back');
    expect(state.footerActions).toEqual([preview]);
    expect(state.hasSubmit).toBe(false);
    expect(state.shouldAskBeforeLeaving).toBe(false);
    expect(state.submission).toBe('fetcher');
    expect(state.submitLabel).toBe('Save');
  });
});
