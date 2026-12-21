---
'@lcabrera/repo-standards': patch
---

`lint:plugins:verify` carries a probe for `unicorn/no-null`, so a lint config that turns the Oxlint rule on by name passes the gate and fails it once the rule stops reporting.
