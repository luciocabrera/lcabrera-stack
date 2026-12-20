type ResolveTriggerKeyActionArgs = {
  readonly hasClearableValue: boolean;
  readonly isNativeButton: boolean;
  readonly isOpen: boolean;
  readonly key: string;
};

export const resolveTriggerKeyAction = ({
  hasClearableValue,
  isNativeButton,
  isOpen,
  key,
}: ResolveTriggerKeyActionArgs) => {
  switch (key) {
    case ' ':
    case 'Enter': {
      return isNativeButton ? undefined : ('toggle' as const);
    }
    case 'ArrowDown':
    case 'ArrowUp': {
      return isOpen ? ('focusSearch' as const) : ('toggle' as const);
    }
    case 'Backspace':
    case 'Delete': {
      return hasClearableValue ? ('clear' as const) : undefined;
    }
    default: {
      return;
    }
  }
};
