---
'@lcabrera/devkit': patch
---

The React component rule now says that a component must be correct without the React Compiler. The compiler skips `node_modules`, so an installed package that ships source runs uncompiled unless the application opts in.
