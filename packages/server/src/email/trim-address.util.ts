const CLOSING_MARKS = new Set("!'),.:;?]}’”»");

export const trimAddress = (address: string) => {
  let end = address.length;

  while (end > 0 && CLOSING_MARKS.has(address.charAt(end - 1))) end -= 1;

  return address.slice(0, end);
};
