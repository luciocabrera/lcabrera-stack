type AssertTimeZonesArgs = {
  readonly columns?: readonly string[];
  readonly timeZones: Readonly<Partial<Record<string, string>>>;
};

export const assertTimeZones = ({
  columns,
  timeZones,
}: AssertTimeZonesArgs) => {
  for (const [column, timeZone] of Object.entries(timeZones)) {
    if (columns !== undefined && !columns.includes(column)) {
      throw new RangeError(
        `timeZones names the column "${column}", which is not one of the allowed columns.`,
      );
    }

    try {
      new Date(0).toLocaleDateString('en', { timeZone });
    } catch (error) {
      throw new RangeError(
        `timeZones gives the column "${column}" the time zone "${String(timeZone)}", which is not one the runtime knows.`,
        { cause: error },
      );
    }
  }
};
