type AssertRouteListArgs = {
  readonly open: readonly string[];
  readonly paths: readonly string[];
};

export const assertRouteList = ({ open, paths }: AssertRouteListArgs) => {
  if (paths.length === 0) {
    throw new RangeError('paths must name at least one path.');
  }

  const unwalked = open.filter((path) => !paths.includes(path));

  if (unwalked.length === 0) {
    return;
  }

  throw new RangeError(
    `open names paths that paths does not list: ${unwalked.join(', ')}.`,
  );
};
