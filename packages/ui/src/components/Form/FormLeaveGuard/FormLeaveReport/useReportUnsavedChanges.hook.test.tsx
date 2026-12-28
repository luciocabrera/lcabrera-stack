// @vitest-environment jsdom

import { cleanup, render, renderHook } from '@testing-library/react';
import { Activity } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type {
  FormLeaveSource,
  FormLeaveState,
} from '#ui/components/Form/FormLeaveGuard/FormLeaveGuard.types';

import { Form } from '#ui/components/Form/Form.component';
import { FormLeaveContext } from '#ui/components/Form/FormLeaveGuard/FormLeaveContext/FormLeaveContext.context';
import { useStore } from '#ui/hooks/useStore.hook';

const createSource = (formId: string): FormLeaveSource => ({
  allowLeave: vi.fn(),
  element: document.createElement('div'),
  formId,
  isUnsaved: () => false,
  subscribe: vi.fn(),
  takePermission: () => false,
});

const renderReportingForm = (sources: readonly FormLeaveSource[]) => {
  const { current: store } = renderHook(() =>
    useStore<FormLeaveState>({ sources }),
  ).result;
  const router = createMemoryRouter([
    {
      element: (
        <FormLeaveContext value={store}>
          <Form fields={[]} mode='create' submitLabel='Save' />
        </FormLeaveContext>
      ),
      path: '/',
    },
  ]);
  const renderIn = (mode: 'hidden' | 'visible') => (
    <Activity mode={mode}>
      <RouterProvider router={router} />
    </Activity>
  );
  const { rerender } = render(renderIn('visible'));

  return {
    setMode: (mode: 'hidden' | 'visible') => {
      rerender(renderIn(mode));
    },
    store,
  };
};

afterEach(cleanup);

describe('useReportUnsavedChanges', () => {
  it('adds the form next to the others, and drops one whose element is gone', () => {
    const shown = createSource('shown');
    const gone = createSource('gone');
    document.body.append(shown.element);
    const { store } = renderReportingForm([shown, gone]);
    const { sources } = store.get();

    expect(sources).toHaveLength(2);
    expect(sources).toContain(shown);
    expect(sources).not.toContain(gone);

    cleanup();

    expect(store.get().sources).toEqual([shown]);

    shown.element.remove();
  });

  it('lists a form once after it was hidden and shown again', () => {
    const { setMode, store } = renderReportingForm([]);

    setMode('hidden');

    expect(store.get().sources).toHaveLength(1);

    setMode('visible');

    expect(store.get().sources).toHaveLength(1);
  });
});
