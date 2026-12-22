export const hasHtmlContentType = (headers: Headers) =>
  (headers.get('Content-Type') ?? '')
    .split(';', 1)
    .join('')
    .trim()
    .toLowerCase() === 'text/html';
