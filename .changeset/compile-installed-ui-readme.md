---
'@lcabrera/ui': patch
---

The Vite example in the README compiles this package with the React Compiler.
The compiler skips `node_modules` unless its `sources` option accepts the file,
so an application that followed the example got components without memoization.
Copy the `sources` function to your own config if you wrote it from that example.
