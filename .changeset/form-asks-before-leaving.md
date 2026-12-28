---
'@lcabrera/ui': minor
---

`Form` asks "Discard changes?" before a link, the back button or any other navigation to another pathname loses unsaved changes, and the browser asks before a reload or a closed tab does. Until now only its own Cancel asked. A value typed and put back as it was does not count, nor does a change of search params. The form's own submit is never asked about, also when its action redirects to another site.

**What to check when you upgrade**

- A form with `cancelTo` asks from now on; one without does not. `shouldAskBeforeLeaving` sets it either way. A login or search form that has `cancelTo` probably needs `shouldAskBeforeLeaving={false}`.
- React Router asks one blocker at a time, the last one registered. Where you have your own `useBlocker` around a form with `cancelTo`, remove it, or set the prop to false.
- A form that saves and stays on the page needs `reset(values)` on its `ref` after the save. It then counts as unchanged and does not ask.

`Modal` stays open until `isOpen` is false. Escape used to close it before `onClose` ran, so a question asked in `onClose` had nothing behind it. A `Modal` whose `onClose` does not set `isOpen` to false no longer closes on Escape. `onClose` is a request to close: it is no longer called a second time after the application itself sets `isOpen` to false. If you used it to learn that the modal had closed, do that work where you set `isOpen`.
