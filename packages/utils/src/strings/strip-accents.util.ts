const LAST_ACCENT = '\u{36F}';

export const stripAccents = (value: string) =>
  value
    .normalize('NFD')
    .replaceAll(/\p{Mn}/gu, (mark) => (mark > LAST_ACCENT ? mark : ''));
