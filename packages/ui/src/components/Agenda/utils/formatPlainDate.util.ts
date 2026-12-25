export const formatPlainDate = (wallTime: number) =>
  new Date(wallTime).toISOString().slice(0, 10);
