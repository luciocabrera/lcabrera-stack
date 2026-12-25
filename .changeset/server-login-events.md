---
'@lcabrera/server': minor
---

A login log in a table of your own. `recordLoginEvent` stores one row per login attempt or logout: one of the outcomes `success`, `wrong_password`, `unknown_email`, `disabled`, `rate_limited`, `busy` and `logout`, with an optional person, email, address, browser and tenant, and the time set by the database clock. For `unknown_email` it keeps no email, since that text may be a password typed into the wrong field, and it refuses a `userId`. `deleteOldLoginEvents` removes the rows older than a number of days, 90 by default, by the database clock, and answers how many it removed. The README documents the table to create, and `LOGIN_OUTCOMES` and `LOGIN_EVENT_RETENTION_DAYS` come from `login-events/login-events.constants`.
