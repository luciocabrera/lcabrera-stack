---
'@lcabrera/ui': minor
---

`FormPreview` takes the `ref` of the form behind it as `formRef`. After the preview closes with errors, the form shows its errors, opens the tab of the first one and focuses that field, as a failed submit does. The `ref` of a `Form` has `showErrors()` for the same without a preview.

The color tokens `brandPrimaryText` and `brandPrimaryTextActive` now say that they color text on the page background, not text on a brand fill.
