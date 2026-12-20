type ResolveNextActiveIndexArgs = {
  readonly activeIndex: number;
  readonly key: string;
  readonly totalItems: number;
};

export const resolveNextActiveIndex = ({
  activeIndex,
  key,
  totalItems,
}: ResolveNextActiveIndexArgs) => {
  const lastIndex = totalItems - 1;

  switch (key) {
    case 'ArrowDown': {
      return Math.min(activeIndex + 1, lastIndex);
    }
    case 'ArrowUp': {
      return activeIndex < 0 ? lastIndex : Math.max(activeIndex - 1, 0);
    }
    case 'End': {
      return lastIndex;
    }
    case 'Home': {
      return Math.min(0, lastIndex);
    }
    default: {
      return;
    }
  }
};
