import { createContext } from 'react';

import type { TStore } from '#ui/hooks/useStore.hook';

import type { FormLeaveState } from '../FormLeaveGuard.types';

export const FormLeaveContext = createContext<
  TStore<FormLeaveState> | undefined
>(undefined);
