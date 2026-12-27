const DAY_WITHOUT_TIME = /^\d{4}(?:-\d\d|-\d\d-\d\d)?$/;

export const isDayWithoutTime = (value: unknown) =>
  typeof value === 'string' && DAY_WITHOUT_TIME.test(value);
