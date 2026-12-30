const PARTS = /^([^/]*)\/([^/]*)$/;

export const parseDatesText = (text: string) => {
  const [, from = '', to = ''] = PARTS.exec(text) ?? [];

  return { from, to };
};
