---
'@lcabrera/devkit': minor
---

At the `full` rung, `db:up` now runs `db-port.mjs`, a script the rung places in the tree's root `scripts` directory, before compose starts the database. When another process already holds `DB_PORT` on `127.0.0.1`, the task stops with a message that names the port and says to set `DB_PORT` in `docker/local/.env`, the file the compose file, the application's seed and its server all read. Docker's own report of the same collision is a failed port forward that names neither. A port held by the tree's own running database is not refused, so `db:seed` can still run `db:up` while the database is up. A `DB_PORT` that is not a port is refused by name. An unset one is left to compose, which already names it. A tree that has not edited its `db:up` task picks up the new command on its next `sync`, and the script arrives with it.
