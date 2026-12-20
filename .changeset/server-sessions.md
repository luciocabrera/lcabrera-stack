---
'@lcabrera/server': minor
---

Adds login sessions the server can end, kept in a Postgres table of your own. `sessions/create-session.util` gives out a random token and stores only its SHA-256 hash. `sessions/find-session.util` answers the user id and the end of the session, or `undefined` for a missing, malformed, unknown or expired token; it throws when the database fails. `sessions/end-session.util` and `sessions/end-user-sessions.util` end one session or all of a user, and `sessions/delete-expired-sessions.util` removes old rows. The database clock decides when a session ends, and every function takes an optional `tx`. `sessions/sessions.types` has the types for a wrapper of your own. The README has the SQL for the table and a complete login example.
