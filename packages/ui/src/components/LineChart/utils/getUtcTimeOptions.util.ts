const MINUTES = { hour: 'numeric', minute: '2-digit' } as const;
const SECONDS = { ...MINUTES, second: '2-digit' } as const;

export const getUtcTimeOptions = (
  value: Date,
): Intl.DateTimeFormatOptions | undefined => {
  if (value.getUTCMilliseconds() !== 0) {
    return { ...SECONDS, fractionalSecondDigits: 3 };
  }

  if (value.getUTCSeconds() !== 0) return SECONDS;

  return value.getUTCHours() === 0 && value.getUTCMinutes() === 0
    ? undefined
    : MINUTES;
};
