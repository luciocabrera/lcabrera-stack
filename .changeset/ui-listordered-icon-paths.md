---
'@lcabrera/ui': patch
---

`ListOrderedIcon` draws its digits 1, 2 and 3 as stroked paths instead of SVG `<text>` elements. The icon now holds no text nodes, so an element holding it has only its own label as `textContent` and `innerText`, and find-in-page or a copy of that element no longer picks up "123". The digits no longer depend on the page's font. They sit where the text glyphs sat, at a stroke weight close to the old bold digits.
