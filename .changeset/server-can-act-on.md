---
'@lcabrera/server': minor
---

Add `canActOn`: whether someone may disable, remove or give a new password to another person, by the roles that person holds.

Check your app if it took 0.22.0. Since that version, `loadUserPermissions` answers no owner rights for an owner whose membership is invited or disabled. That is right for what a person may do. If you read another person's permissions with it to decide who may act on them, those owners are no longer protected: someone who only manages people could give an invited owner a new password and sign in as them. Replace that check with `canActOn({ granter, membersTable, schema, tx, userId })`.
