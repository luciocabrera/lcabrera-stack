const OTHER_PACKAGE_FILE =
  /^[^?]*[\\/]node_modules[\\/](?!@lcabrera[\\/]ui[\\/]|[^?]*[\\/]node_modules[\\/])/u;

export const isReactCompilerSource = (filename: string) =>
  !OTHER_PACKAGE_FILE.test(filename);
