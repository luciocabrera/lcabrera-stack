---
'@lcabrera/devkit': patch
---

The "Client Action" example in the `react-router-framework-mode` skill reads the form data from `request.clone()`. The previous example read `request.formData()` and then called `serverAction()`, which reads the same body again, so a form built from it failed in the browser with "body stream already read" and posted nothing.

If you copied that example, change your own code: in every `clientAction` that reads the body and then calls `serverAction()`, replace `request.formData()` with `request.clone().formData()`. The same applies to `request.json()` and `request.text()`. `devkit sync` updates the skill, not the code you wrote from it.
