type AssertTimeZonesArgs = {
  readonly columns?: readonly string[];
  readonly timeZones: Readonly<Partial<Record<string, string>>>;
};

type ResolveTimeZoneArgs = {
  readonly column: string;
  readonly timeZone: string | undefined;
};

const OFFSET_ZONE = /^[+-]/;

const resolveTimeZone = ({ column, timeZone }: ResolveTimeZoneArgs) => {
  try {
    return new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions()
      .timeZone;
  } catch (error) {
    throw new RangeError(
      `timeZones gives the column "${column}" the time zone "${String(timeZone)}", which is not one the runtime knows.`,
      { cause: error },
    );
  }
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

    if (OFFSET_ZONE.test(resolveTimeZone({ column, timeZone }))) {
      throw new RangeError(
        `timeZones gives the column "${column}" the offset "${String(timeZone)}", which Postgres does not read with one sign everywhere. Use a zone name such as Etc/GMT-1 or Europe/Madrid.`,
      );
    }
  }
};
