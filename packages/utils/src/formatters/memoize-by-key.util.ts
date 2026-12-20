const MAX_ENTRIES = 200;

type MemoizeByKeyArgs<TArgs, TValue> = {
  readonly create: (args: TArgs) => TValue;
  readonly toKey: (args: TArgs) => string;
};

export const memoizeByKey = <TArgs, TValue>({
  create,
  toKey,
}: MemoizeByKeyArgs<TArgs, TValue>) => {
  const cache = new Map<string, { readonly value: TValue }>();

  return (args: TArgs) => {
    const key = toKey(args);
    const cached = cache.get(key);

    if (cached !== undefined) return cached.value;

    const value = create(args);

    if (cache.size === MAX_ENTRIES) cache.clear();

    cache.set(key, { value });

    return value;
  };
};
