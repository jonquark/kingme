# Deploying KingMe to Clever Cloud

Goal: prove the deploy pipeline early. The app is a Rust (axum) server that
serves `web/` and the JSON API, backed by a shared PostgreSQL instance using
the `kingme` schema (per the README, one schema per app).

## One-time setup

1. Create a **Rust application** on Clever Cloud (console or `clever create --type rust`).
2. Add a **PostgreSQL addon** to the app. Clever Cloud injects
   `POSTGRESQL_ADDON_URI` (`postgresql://user:pass@host/db`) into the app;
   the server reads `DATABASE_URL` first, then `POSTGRESQL_ADDON_URI`.
3. Apply the schema once to the addon database (the `kingme` schema keeps us
   separate from wsw / the French app on the same instance):

   ```sh
   psql "$POSTGRESQL_ADDON_URI" -f server/schema.sql
   ```

   (Grab the URI from the addon's "environment variables" panel, or
   `clever env` / the console.)

4. Set environment variables on the app:

   | Variable | Value |
   |---|---|
   | `CC_APP_FOLDER` | `server` (Cargo.toml lives there, not at repo root) |
   | `KINGME_API_TOKEN` | a random string, e.g. `openssl rand -hex 32` — required on `/api/*` |
   | `PORT` | set automatically by Clever Cloud; the server already reads it and binds `0.0.0.0` |

   `Cargo.lock` is committed, which the Rust buildpack expects.

5. Deploy from this repo: `git push clever dev:master` (add the Clever Cloud
   remote first: `clever git:deploy` / console → "git remote"). HTTPS is on
   by default at `https://<app-id>.cleverapps.io`.

## How the pieces fit at runtime

- The buildpack runs `cargo build --release` in `server/` and starts the binary.
- On startup the server connects to Postgres and seeds `kingme.monarchs` from
  `data/monarchs.json`, which is embedded into the binary at compile time
  (`include_str!`), so no data file needs to ship with the deploy. Verify the
  "seeded 57 monarchs" log line on first boot.
- The PWA is served at `/`; it fetches `/config.js` (served by the backend,
  contains the API token) and then calls `/api/monarchs` and `/api/reviews`
  with `Authorization: Bearer <token>`.

## Auth status — read this before inviting users

`KINGME_API_TOKEN` is a **shared-secret speed bump, not real auth**: the PWA
is public, so the token in `/config.js` is readable by anyone. It stops
casual drive-by writes only. Review state is keyed by `user_id` and user
"jon" is seeded, so when a second user (e.g. your son) needs an account,
replace the token check with real per-user auth (sessions/passwords) — no
schema migration needed, the tables are already multi-user.
