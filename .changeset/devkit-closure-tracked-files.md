---
'@lcabrera/devkit': minor
---

`devkit closure` counts a file as present only when git tracks it, so an ignored file on one machine no longer fails the check. A shipped file that named a local environment file failed wherever that file existed and passed in a clean checkout of the same commit. A script you have not yet added to git now reads as missing; `git add` is enough to fix that. Outside a repository, or in one that tracks nothing yet, the check still goes by the disk. If git cannot read the repository, the check fails and prints git's message.
