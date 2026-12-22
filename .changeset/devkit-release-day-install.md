---
'@lcabrera/devkit': patch
---

The README no longer advises lifting pnpm's minimum release age for the first install. With the delay lifted, young third-party versions reach the committed lockfile and a frozen install at the default age refuses it for a day. Left on, pnpm appends only the new `@lcabrera/*` versions to `minimumReleaseAgeExclude`, and `create` commits that file with the lockfile.
