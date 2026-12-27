const PACKAGES_FOLDER = '/node_modules/';
const SOURCE_PACKAGE = '@lcabrera/ui/';

export const isReactCompilerSource = (filename: string) => {
  const [path = ''] = filename.replaceAll('\\', '/').split('?', 1);
  const packagesFolderStart = path.lastIndexOf(PACKAGES_FOLDER);

  return (
    packagesFolderStart === -1 ||
    path.startsWith(
      SOURCE_PACKAGE,
      packagesFolderStart + PACKAGES_FOLDER.length,
    )
  );
};
