type ToZonedCalendarDayArgs = {
  readonly timeZone: string;
  readonly value: Date;
};

export const toZonedCalendarDay = ({
  timeZone,
  value,
}: ToZonedCalendarDayArgs) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      day: 'numeric',
      month: 'numeric',
      timeZone,
      year: 'numeric',
    })
      .formatToParts(value)
      .map(({ type, value: part }) => [type, part]),
  );

  return {
    day: Number(parts.day),
    month: Number(parts.month),
    year: Number(parts.year),
  };
};
