import { PASSWORD_MANAGER_IGNORE_PROPS } from '#ui/constants/autofill.constants';

export const NO_AUTOFILL_INPUT_PROPS = {
  autoComplete: 'one-time-code',
  ...PASSWORD_MANAGER_IGNORE_PROPS,
} as const;
