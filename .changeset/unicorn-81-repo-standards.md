---
'@lcabrera/repo-standards': patch
---

Rewrites the fallbacks in `validatePrBase`, `validateBranchName`, `parseLsRemoteHeads`, `buildPublishExports`, `packedSurfaceProblems`, `summarizeThreads` and the scripts behind the ESLint, fallow, React Doctor and API-surface gates. Where only `undefined` can arrive, the fallback is now a default parameter. Where `null` or an empty string can, the handling stays and only its shape changes. Each returns what it returned before for a missing, `null` or empty input, so nothing changes at runtime.
