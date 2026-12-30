type SyncDayInputArgs = {
  readonly day: string;
  readonly input: HTMLInputElement | null;
};

export const syncDayInput = ({ day, input }: SyncDayInputArgs) => {
  if (input !== null && input.value !== day) input.value = day;
};
