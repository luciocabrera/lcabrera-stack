---
'@lcabrera/ui': minor
---

`RouteErrorBoundary` takes `notFoundIllustration`, the picture to show when the error is a 404 route response. It replaces the broken-data-connection illustration for that response, and `null` shows none. Every other error, a thrown `Error` and a response with any other status included, keeps the broken-data-connection illustration. Without `notFoundIllustration`, every error shows that illustration, as before.
