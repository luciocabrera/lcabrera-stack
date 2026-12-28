import type { ReactNode } from 'react';

type MockButtonProps = {
  readonly children: ReactNode;
  readonly isBusy?: boolean;
  readonly isDisabled?: boolean;
  readonly onClick?: () => void;
};

export const MockButton = ({
  children,
  isBusy = false,
  isDisabled = false,
  onClick,
}: MockButtonProps) => (
  <button
    aria-disabled={isBusy || undefined}
    disabled={isDisabled}
    onClick={isBusy ? undefined : onClick}
    type='button'
  >
    {children}
  </button>
);
