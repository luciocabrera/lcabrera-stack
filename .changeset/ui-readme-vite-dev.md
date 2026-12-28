---
'@lcabrera/ui': patch
---

The Vite example in the README works on the development server too. It gives
Vite's dependency scan this package's own files in `optimizeDeps.entries`.
Without them the CommonJS packages the components import reached the browser as
they are, and the page stayed empty.
