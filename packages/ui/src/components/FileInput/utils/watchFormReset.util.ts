type WatchFormResetArgs = {
  readonly input: HTMLInputElement;
  readonly onReset: () => void;
};

export const watchFormReset = ({ input, onReset }: WatchFormResetArgs) => {
  const view = input.ownerDocument.defaultView;

  const handleReset = (event: Event) => {
    if (view === null || event.target !== input.form) {
      return;
    }

    view.setTimeout(() => {
      if (!event.defaultPrevented) {
        onReset();
      }
    });
  };

  input.ownerDocument.addEventListener('reset', handleReset, {
    capture: true,
  });

  return () => {
    input.ownerDocument.removeEventListener('reset', handleReset, {
      capture: true,
    });
  };
};
