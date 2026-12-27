const FIRST_LETTER = /[\p{L}\p{N}]\p{M}*/u;

export const getInitials = (name: string) => {
  const letters = name
    .split(/\s/u)
    .flatMap((word) => FIRST_LETTER.exec(word) ?? []);

  return [letters.at(0), letters.slice(1).at(-1)].join('').toUpperCase();
};
