const THIN_SPACE = '\u{2009}';

export const toPlainSpaces = (text: string) => text.replaceAll(THIN_SPACE, ' ');
