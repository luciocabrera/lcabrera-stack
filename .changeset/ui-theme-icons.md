---
'@lcabrera/ui': minor
---

Each named theme can have its own icon, and the built-in ones are drawn instead of emoji.

- `icon` on an option of `themes`, and on its `system`, is what the closed sidebar and an icon-only `ThemePicker` draw for that theme. Two dark themes no longer have to look the same there.
- Without an `icon` they draw a sun, a moon or a screen in the text colour. The light and dark button of an app without `themes` does too. The emoji were drawn by the device, and were an empty box on one without an emoji font.
- `SunIcon`, `MoonIcon` and `MonitorIcon` are new in `@lcabrera/ui/components/Icons`.

A test that looks for `☀️`, `🌙` or `🖥️` in the navigation has to look for the name of the button instead.
