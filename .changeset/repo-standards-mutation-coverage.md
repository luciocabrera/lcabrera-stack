---
'@lcabrera/repo-standards': patch
---

`repo-fallow-gate mutation` fails when no test runs a changed line. It checked only that the tests caught every mutant they ran, so code without any test passed with a 100% score. It now passes `--min-coverage 100` to fallow as well. An upgrade can fail a pull request that passed before; the fix is a test for the line the report names.
