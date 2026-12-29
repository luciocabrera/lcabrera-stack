type GetNextMenuIndexArgs = {
  readonly count: number;
  readonly index: number;
  readonly key: string;
};

export const getNextMenuIndex = ({
  count,
  index,
  key,
}: GetNextMenuIndexArgs) => {
  switch (key) {
    case 'ArrowDown': {
      return (index + 1) % count;
    }
    case 'ArrowUp': {
      return (index - 1 + count) % count;
    }
    case 'End': {
      return count - 1;
    }
    case 'Home': {
      return 0;
    }
    default: {
      return undefined;
    }
  }
};
