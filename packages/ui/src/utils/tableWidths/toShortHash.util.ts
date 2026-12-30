type ToShortHashArgs = {
  readonly length: number;
  readonly text: string;
};

const FNV_OFFSET = 2_166_136_261;
const FNV_PRIME = 16_777_619;
const RADIX = 36;

/** A short name for a key in a cookie (FNV-1a, in base 36). Two keys can share one, so it is no use where that would matter. */
export const toShortHash = ({ length, text }: ToShortHashArgs) =>
  new TextEncoder()
    .encode(text)
    .reduce((hash, byte) => Math.imul(hash ^ byte, FNV_PRIME) >>> 0, FNV_OFFSET)
    .toString(RADIX)
    .padStart(length, '0')
    .slice(-length);
