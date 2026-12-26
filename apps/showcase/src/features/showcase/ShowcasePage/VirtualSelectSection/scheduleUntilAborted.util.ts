type ScheduleUntilAbortedArgs = {
  readonly callback: () => void;
  readonly delayMs: number;
  readonly signal: AbortSignal | undefined;
};

export const scheduleUntilAborted = ({
  callback,
  delayMs,
  signal,
}: ScheduleUntilAbortedArgs) => {
  if (signal?.aborted) return;

  const timer = setTimeout(callback, delayMs);
  signal?.addEventListener(
    'abort',
    () => {
      clearTimeout(timer);
    },
    { once: true },
  );
};
