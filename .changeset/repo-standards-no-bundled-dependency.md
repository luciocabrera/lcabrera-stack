---
'@lcabrera/repo-standards': minor
---

`repo-verify-publish` fails a packed tarball that holds a file under a `node_modules` directory, at the root or nested in `dist`, and names how many files and the first one. A build inlines an import that neither `dependencies` nor `peerDependencies` names, so that copy reaches every installer while no `exports` entry can import it. A file whose name only contains `node_modules` is not counted.
