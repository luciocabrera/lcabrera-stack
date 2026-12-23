export const parseAcceptLanguage = (acceptLanguage: string) =>
  acceptLanguage
    .split(',')
    .map((entry) => {
      const quality = entry
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith('q='));

      return {
        quality: quality === undefined ? 1 : Number(quality.slice(2)),
        tag: entry.replace(/;.*/u, '').trim().toLowerCase(),
      };
    })
    .filter(({ quality }) => quality > 0)
    .toSorted((first, second) => second.quality - first.quality);
