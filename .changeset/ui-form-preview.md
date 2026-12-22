---
'@lcabrera/ui': minor
---

Adds `FormPreview`, a dialog that shows the real page with a form's unsaved values, and `formPreviewMiddleware` with `formPreviewContext` in `@lcabrera/ui/server` for the route that renders it.

- Pass the form's `FormData` as `formData` to open the dialog, and `undefined` to close it. The dialog posts every text entry into a named `iframe` at `getPath({ page, language })`, with the chosen page and language added as `preview-page` and `preview-language`. `frameName`, `pageFieldName` and `languageFieldName` rename them. File entries are not posted.
- `pages`, `languages` and `screens` are toggles. Each shows only with two or more options, and the first option is chosen at the start. A screen's `width` sizes the frame and scales the page down to fit.
- While `errors` has any entry, the dialog lists them in a warning `InfoBox` instead of the frame and posts nothing. `renderErrors` replaces the box.
- The footer has keep editing and the `saveChoices`. Each choice submits the values with its `overrides` through the router, to `action` or the current route. The last choice is the primary button, and the choices are disabled while the router navigates. `shouldCloseOnSave` closes the dialog after a save and is off by default.
- The texts come from the new `formPreview` translations section, and `labels` overrides them for one dialog. `customStylex` styles the dialog.
- `formPreviewMiddleware` puts a POST's `FormData` on `formPreviewContext`, leaving the body readable, and holds `undefined` for any other method. It sets `X-Robots-Tag: noindex` on every response. Authorisation stays with the route's own guard, and the page needs `frame-ancestors 'self'`, which the default policy of `createSecurityHeadersMiddleware` already sends.
