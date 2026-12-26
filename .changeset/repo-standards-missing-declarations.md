---
'@lcabrera/repo-standards': minor
---

`repo-verify-publish` fails a packed tarball that ships a module's JavaScript without its declaration, and names each missing `.d.mts` file. A build can leave a declaration out and still exit 0, and until now only one that an `exports` entry names was caught. A module counts when `dist` holds the built form of a file under `src`, so a shared chunk with no source file of its own is not reported.
