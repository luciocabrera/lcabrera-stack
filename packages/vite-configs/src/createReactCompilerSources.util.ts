const INSTALLED_FILE = /^[^?]*\/node_modules\/(?<file>.*)/u;

export const createReactCompilerSources =
  (compiledPackages: readonly string[]) => (filename: string) => {
    const file = INSTALLED_FILE.exec(filename.replaceAll('\\', '/'))?.groups
      ?.file;

    return (
      file === undefined ||
      compiledPackages.some((name) => file.startsWith(`${name}/`))
    );
  };
