---
'@lcabrera/ui': minor
---

`HelpGuide` takes `titleHeadingStylex`, which reaches each topic title's heading after its default styles, so a font size set there sizes the title. `titleStylex` still reaches the title's container, where only inherited properties such as the font family reach the heading. `Title` takes the matching `headingStylex`.

The default English `navigation.opensInNewTab` text is now `'opens in a new tab'`. The hint always follows a label in parentheses, so a link reads "Docs (opens in a new tab)".

The `FormPreview` footer gives its buttons one width and aligns them to the end of a wide dialog, and stacks them at full width on a narrow screen. The keep-editing action is an outlined button instead of a borderless one.
