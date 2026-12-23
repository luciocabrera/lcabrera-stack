const GLOB_SYNTAX = /[()*?[\]{|}]|^!|[!+@](?=\()/gu;

export const toGlobPath = (filePath: string) =>
  filePath.replaceAll('\\', '/').replaceAll(GLOB_SYNTAX, String.raw`\$&`);
