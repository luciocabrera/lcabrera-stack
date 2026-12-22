---
'@lcabrera/repo-standards': patch
---

`repo-verify-publish` now skips the import smoke for a package that has a peer outside the packed set, optional peers included. It used to read only `dependencies`, so a package whose peers were all optional counted as importable without a registry, and its subpaths then failed to load in the smoke with `ERR_MODULE_NOT_FOUND`. A peer packed in the same run still counts as satisfied.
