---
'@lcabrera/server': minor
'@lcabrera/ui': patch
---

**Breaking:** `loadUserPermissions` takes a required `membersTable`, and the owner role counts only while the person's membership is `active`. An invited or disabled person with that role now gets `isOwner: false` and none of the owner's keys, which is what `isLastOwner` already said of them. Pass the table you pass to `isLastOwner`, for example `membersTable: 'memberships'`. Other roles are read as before.
