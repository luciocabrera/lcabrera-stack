type KeyItemsArgs<TItem> = {
  readonly items: readonly TItem[];
  readonly toText: (item: TItem) => string;
};

export const keyItems = <TItem>({ items, toText }: KeyItemsArgs<TItem>) => {
  const seen = new Map<string, number>();

  return items.map((item, index) => {
    const text = toText(item);
    const occurrence = (seen.get(text) ?? 0) + 1;

    seen.set(text, occurrence);

    return { index, item, key: `${occurrence}:${text}` };
  });
};
