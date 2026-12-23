type WatchFormResetArgs = {
  readonly input: HTMLInputElement;
  readonly onReset: () => void;
};

export const watchFormReset = ({ input, onReset }: WatchFormResetArgs) => {
  const view = input.ownerDocument.defaultView;
  const pendingTimeouts = new Set<number>();

  const handleReset = (event: Event) => {
    if (view === null || event.target !== input.form) {
      return;
    }

    const timeoutId = view.setTimeout(() => {
      pendingTimeouts.delete(timeoutId);

      if (!event.defaultPrevented) {
        onReset();
      }
    });

    pendingTimeouts.add(timeoutId);
  };

  input.ownerDocument.addEventListener('reset', handleReset, { capture: true });

  return () => {
    input.ownerDocument.removeEventListener('reset', handleReset, {
      capture: true,
    });

    for (const timeoutId of pendingTimeouts) {
      view?.clearTimeout(timeoutId);
    }
  };
};
