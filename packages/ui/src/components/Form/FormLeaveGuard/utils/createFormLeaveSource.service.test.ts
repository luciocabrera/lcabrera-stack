// @vitest-environment jsdom

import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  FormFieldsState,
  FormMetaState,
} from '#ui/components/Form/contexts/FormContext/FormContext.types';

import { getInitialFormMetaState } from '#ui/components/Form/contexts/FormContext/utils/getInitialFormMetaState.util';
import { useStore } from '#ui/hooks/useStore.hook';

import { createFormLeaveSource } from './createFormLeaveSource.service';

const createStore = <TState extends Record<string, unknown>>(state: TState) =>
  renderHook(() => useStore(state)).result.current;

const createSource = () => {
  const element = document.createElement('div');
  document.body.append(element);
  const fieldsStore = createStore<FormFieldsState<Record<string, unknown>>>({
    errors: {},
    initialValues: { name: 'Ada' },
    isErrorFocusPending: false,
    values: { name: 'Grace' },
  });
  const metaStore = createStore<FormMetaState>(
    getInitialFormMetaState({
      cancelLabel: 'Cancel',
      fields: [],
      formId: 'form-1',
      leafFields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      mode: 'edit',
      shouldAskBeforeLeaving: true,
      submitLabel: 'Save',
    }),
  );

  return {
    element,
    fieldsStore,
    metaStore,
    source: createFormLeaveSource({ element, fieldsStore, metaStore }),
  };
};

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

describe('createFormLeaveSource', () => {
  it('is unsaved while the values differ from the starting point', () => {
    const { fieldsStore, source } = createSource();

    expect(source.formId).toBe('form-1');
    expect(source.isUnsaved()).toBe(true);

    fieldsStore.set({ values: { name: 'Ada' } });

    expect(source.isUnsaved()).toBe(false);
  });

  it.each([
    { meta: { mode: 'view' }, when: 'in view mode' },
    { meta: { shouldAskBeforeLeaving: false }, when: 'told not to ask' },
  ] as const)('is not unsaved $when', ({ meta }) => {
    const { metaStore, source } = createSource();
    metaStore.set(meta);

    expect(source.isUnsaved()).toBe(false);
  });

  it('is not unsaved once its element has left the document', () => {
    const { element, source } = createSource();
    element.remove();

    expect(source.isUnsaved()).toBe(false);
  });

  it('gives its permission once', () => {
    const { metaStore, source } = createSource();

    expect(source.takePermission()).toBe(false);

    metaStore.set({ isLeaveAllowed: true });

    expect(source.takePermission()).toBe(true);
    expect(source.takePermission()).toBe(false);
  });

  it('gives permission from outside only while it is unsaved', () => {
    const { fieldsStore, source } = createSource();

    source.allowLeave();
    expect(source.takePermission()).toBe(true);

    fieldsStore.set({ values: { name: 'Ada' } });
    source.allowLeave();
    expect(source.takePermission()).toBe(false);
  });

  it('tells a subscriber about both stores until it unsubscribes', () => {
    const { fieldsStore, metaStore, source } = createSource();
    const onChange = vi.fn();
    const unsubscribe = source.subscribe(onChange);

    fieldsStore.set({ values: { name: 'Joan' } });
    metaStore.set({ mode: 'view' });

    expect(onChange).toHaveBeenCalledTimes(2);

    unsubscribe();
    fieldsStore.set({ values: { name: 'Ada' } });
    metaStore.set({ mode: 'edit' });

    expect(onChange).toHaveBeenCalledTimes(2);
  });
});
