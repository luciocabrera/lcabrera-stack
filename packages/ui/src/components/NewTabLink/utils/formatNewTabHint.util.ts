export const formatNewTabHint = (hint: string) => {
  const text = hint.trim();

  if (text === '') {
    return '';
  }

  return text.startsWith('(') && text.endsWith(')') ? ` ${text}` : ` (${text})`;
};
