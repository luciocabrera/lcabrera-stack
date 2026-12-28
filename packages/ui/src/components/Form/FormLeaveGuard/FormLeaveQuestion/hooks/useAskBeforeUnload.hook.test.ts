// @vitest-environment jsdom

import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { FormLeaveSource } from '#ui/components/Form/FormLeaveGuard/FormLeaveGuard.types';

import { isUnloadStopped } from '#ui/utils/tests/isUnloadStopped.util';

const mockUseFetchers = vi.fn();

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useFetchers: () => mockUseFetchers(),
  useNavigation: () => ({ state: 'idle' }),
}));

const { useAskBeforeUnload } = await import('./useAskBeforeUnload.hook');

const createSource = (formId: string): FormLeaveSource => ({
  allowLeave: vi.fn(),
  element: document.createElement('form'),
  formId,
  isUnsaved: () => true,
  subscribe: vi.fn(),
  takePermission: () => false,
});

afterEach(cleanup);

describe('useAskBeforeUnload', () => {
  it.each([
    { isAsked: false, state: 'submitting' },
    { isAsked: false, state: 'loading' },
    { isAsked: true, state: 'idle' },
  ])(
    'asks about a form whose fetcher is $state: $isAsked',
    ({ isAsked, state }) => {
      mockUseFetchers.mockReturnValue([{ key: 'one', state }]);
      renderHook(() => {
        useAskBeforeUnload([createSource('one')]);
      });

      expect(isUnloadStopped()).toBe(isAsked);
    },
  );

  it('asks about one form while another is being sent', () => {
    mockUseFetchers.mockReturnValue([{ key: 'one', state: 'submitting' }]);
    renderHook(() => {
      useAskBeforeUnload([createSource('one'), createSource('two')]);
    });

    expect(isUnloadStopped()).toBe(true);
  });
});
