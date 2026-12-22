---
'@lcabrera/server': minor
---

Back up and restore a Postgres database and the folders beside it, from code through `@lcabrera/server/backup/*` or from the new `lcabrera-backup` command, which reads the same options from a JSON file inside the folder it runs in. Each backup is a folder named by its UTC time, holding the dump and a copy of each configured folder. A dump is trusted only when it ends with pg_dump's completion line; one that does not is rejected and its folder removed. Old backups are pruned by count or by age, never the one just made. A restore asks for a confirmation word unless `--yes` or `isConfirmed` is given, saves the current state as a backup first, then restores the folders and the database. Hooks run before and after a backup and a restore. `pg_dump` and `psql` run locally or in a `docker compose` service, as argument lists with no shell, and the connection is read from environment variables you name, so the password never reaches a command line.

The package now declares `engines.node` as `>=26`, which a strict installer enforces; the README said Node 20 before.
