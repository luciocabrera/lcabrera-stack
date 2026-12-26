---
'@lcabrera/server': minor
'@lcabrera/ui': patch
---

**Breaking:** `loadUserPermissions` takes a required `membersTable`, and the owner role counts only while the person's membership is `active`. An invited or disabled person with that role now gets `isOwner: false` and none of the owner's keys, which is what `isLastOwner` already said of them. Other roles are read as before.

What an app must change:

1. Add `membersTable` to every `loadUserPermissions` call, with the table you pass to `isLastOwner`:

   ```ts
   loadUserPermissions({
     membersTable: 'memberships',
     schema: 'app',
     tx,
     userId,
   });
   ```

2. Check that the app role may `SELECT` from that table. It may if the table is in the `tables` of `toAppRoleSql`.
3. Set the membership to `active` when a person accepts their invitation. Until then an invited owner has no owner rights.
