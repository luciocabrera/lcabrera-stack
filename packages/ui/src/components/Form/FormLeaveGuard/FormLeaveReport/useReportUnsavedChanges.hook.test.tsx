// @vitest-environment jsdom

import { cleanup, render, renderHook } from '@testing-library/react';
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
  element: document.createElement('div'),
  formId,
  isUnsaved: () => false,
  subscribe: vi.fn(),
  takePermission: () => false,
});

afterEach(cleanup);

describe('useReportUnsavedChanges', () => {
  it('adds the form next to the others, and drops one whose element is gone', () => {
    const shown = createSource('shown');
    const gone = createSource('gone');
    document.body.append(shown.element);
    const { current: store } = renderHook(() =>
      useStore<FormLeaveState>({ sources: [shown, gone] }),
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
    render(<RouterProvider router={router} />);
    const { sources } = store.get();

    expect(sources).toHaveLength(2);
    expect(sources).toContain(shown);
    expect(sources).not.toContain(gone);

    cleanup();

    expect(store.get().sources).toEqual([shown]);

    shown.element.remove();
  });
});
