const ENTITIES: Readonly<Record<string, string>> = {
  '"': '&quot;',
  '&': '&amp;',
  "'": '&#39;',
  '<': '&lt;',
  '>': '&gt;',
};

export const escapeHtml = (value: string) =>
  value.replaceAll(/["&'<>]/g, (character) => ENTITIES[character] ?? character);
