---
id: docker-local-ports
title: Publish the local database ports on this machine only
owner: agent:claude
status: review
branch: fix/1737-docker-local-ports
area:
  - docker/local/docker-compose.yml
started: 2026-12-20
updated: 2026-12-20
plan: (none)
pr: (none)
issue: #1737
---

## Goal

Bind the Postgres and pgAdmin ports of the local compose file to 127.0.0.1.
