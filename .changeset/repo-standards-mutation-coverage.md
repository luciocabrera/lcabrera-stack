---
'@lcabrera/repo-standards': minor
---

`repo-fallow-gate mutation` fails on a changed line that no test runs, in a file that tests import. It checked only that the tests caught every mutant they ran, so an untested branch passed with a 100% score. An upgrade can fail a pull request that passed before; the fix is a test for the line the report names. A file that no test imports is judged as before, and the gate names it: `repo-fallow-gate coverage-gaps` is the check for those.
