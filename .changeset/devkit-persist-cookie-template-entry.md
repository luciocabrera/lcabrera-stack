---
'@lcabrera/devkit': patch
---

The created tree's test for its persist-cookie route now submits the `language` cookie, one the action writes. It used to submit a cookie name the action did not build, which the action now refuses with a `400`, so the test failed in every tree created against the current `@lcabrera/ui`.
