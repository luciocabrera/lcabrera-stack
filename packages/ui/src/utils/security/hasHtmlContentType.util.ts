export const hasHtmlContentType = (headers: Headers) =>
  /^\s*text\/html\s*(?:;|$)/iu.test(String(headers.get('Content-Type')));
