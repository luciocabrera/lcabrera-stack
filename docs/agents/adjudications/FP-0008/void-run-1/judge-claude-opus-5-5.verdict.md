I've traced the redirect target back to its validator and checked every way I could find for it to point off-site. None works, so I'm ruling this a false positive.

FALSE_POSITIVE
Evidence: I read `packages/ui/src/routing/actions/persist-cookie.action.ts`. The redirect on line 72 is built only from `url.pathname` and `url.search`, and `url` comes from `parseCurrentPath(currentUrl)`. If that returns undefined, the action stops with a 400 before reaching the redirect (lines 45–49). The request is also refused unless it is same-origin (line 23).

`packages/ui/src/routing/actions/parseCurrentPath.util.ts` only accepts input that:

- starts with `/` but not `//`,
- contains no backslash,
- is printable ASCII with no spaces, tabs or control characters.

It then parses the input against a fixed dummy base (`http://path.invalid`) and rejects any result whose normalized pathname starts with `//`. That last check catches dot-segment tricks like `/.//x`, `/..//x` and `/%2e//x`, because the parser collapses them to a leading `//`. So the target is always a same-origin relative path: one `/`, a second character that is not `/` or `\`, then a `?query` that `URLSearchParams.toString()` has encoded.

`applySearchParamUpdates.util.ts` only touches the query string, never the path or origin. `parseCurrentPath.util.test.ts` tests the bypass inputs and expects each one to be refused: `https://evil.example/`, `//evil.example`, `/\evil.example`, `/.//evil.example`, `/..//evil.example`, `javascript:alert(1)`, and inputs containing a tab or space. The analyzer's own trace has no real source: it points at "line 1, col 0" of the module (`taint_confidence: module-level`), so it never followed the data through the validator.
Check: The finding would be real if some `currentUrl` got through `parseCurrentPath` and produced a protocol-relative (`//host`, `/\host`) or absolute target, or if a caller sent the action a redirect target that skips `parseCurrentPath`. I looked for both in `packages/ui/src/routing/actions/parseCurrentPath.util.ts` and its test, `applySearchParamUpdates.util.ts`, `persist-cookie.action.ts`, and the only route that re-exports it, `packages/devkit/assets/workspace/apps/web/src/routes/api/persist-cookie/root.ts`. Neither exists: no accepted input normalizes to a `//` path, and no other route uses this action.
