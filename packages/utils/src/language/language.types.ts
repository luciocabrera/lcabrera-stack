export type PagePaths<TLanguage extends string, TPageId extends string> = {
  /** Pages whose path is followed by an item id that is the same in every language. */
  readonly collections: readonly TPageId[];
  readonly defaultLanguage: TLanguage;
  /** In the order a language switch lists them. */
  readonly languages: readonly TLanguage[];
  /** Every path starts with `/<language>`, the language it is written in. */
  readonly pages: PagePathTable<TLanguage, TPageId>;
};

export type PagePathTable<TLanguage extends string, TPageId extends string> = {
  readonly [Language in TLanguage]: { readonly [PageId in TPageId]: string };
};
