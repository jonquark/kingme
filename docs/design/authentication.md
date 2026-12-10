# Authentication design

Status: proposal. Replaces the current static `KINGME_API_TOKEN` bearer guard
(see the header comment in `server/src/main.rs`), which is explicitly not real
auth — the token ships in the public `/config.js`.

Goals: email + password login, server-side sessions in PostgreSQL, passwords
stored salted and hashed with the algorithm recorded per row. Stack is Rust
(axum) + tokio-postgres against schema `kingme` on the shared Clever Cloud
instance, so everything below fits the existing single-`Client` setup.

## Password hashing

Use the **`argon2` crate** (RustCrypto) with **Argon2id** — the current OWASP
recommendation for password storage.

- `argon2::PasswordHasher` / `PasswordVerifier` handle salting internally;
  never generate or store salts separately.
- The stored value is a **PHC string**, e.g.
  `$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$...hash...`
  The algorithm id, version, and cost parameters are embedded in the string
  itself, so the hash is self-describing.
- OWASP minimum parameters: **m = 19 MiB (19456 KiB), t = 2, p = 1**. We start
  stronger (m = 64 MiB, t = 3, p = 4) and treat the stored params as the source
  of truth — see rehash-on-login below.
- Verification uses the crate's constant-time comparison; no manual
  string compares.

`bcrypt` (the `bcrypt` crate) is the acceptable fallback if Argon2 memory cost
is ever a problem on the host, but Argon2id is the default choice.

### Rehash-on-login

On every successful login, parse the stored PHC string; if its algorithm or
parameters differ from the current policy, verify with the old params, then
re-hash with the new policy and update the row. This gives free, gradual
upgrades and password changes without a migration.

## Sessions

Server-side sessions in Postgres; the browser only holds an opaque token.

- Token: 32 random bytes from the **`rand`** crate, base64url-encoded
  (43 chars, URL/cookie safe).
- The cookie carries the raw token; the database stores only its **SHA-256
  hash** (`sha2` crate, hex, 64 chars) as the primary key — a DB leak then
  does not yield usable session tokens.
- Cookie attributes: `HttpOnly`, `Secure` (always on in prod; the PWA is
  served over HTTPS on Clever Cloud), `SameSite=Lax`, `Path=/`. Name e.g.
  `kingme_session`. No `__Host-` prefix needed since we always set `Secure`.
- Lifetime: 30 days absolute expiry (`expires_at`), with `last_seen` updated
  on use for optional sliding renewal. A periodic cleanup deletes expired
  rows (can run opportunistically on login, no cron needed).
- Logout = delete the session row. "Log out everywhere" = delete all rows for
  the user.

## API surface

All under `/api/auth`, JSON, cookie-based (PWA same-origin, so no CORS work):

- `POST /api/auth/login` — `{email, password}` → sets session cookie, returns
  the user. On failure return a generic 401 (no "user not found" vs "wrong
  password" distinction) and apply rate limiting.
- `POST /api/auth/logout` — deletes the current session.
- `GET /api/auth/me` — current user from the session, or 401.
- Registration: **invite/seed-only for now** (users are family; Jon adds his
  son via SQL or a small admin endpoint). Open self-registration is an open
  question, not a default.

Login identifier is **`email`**, not the human-readable `name` (which stays as
the display name).

Auth enforcement: an axum `FromRequestParts` extractor (e.g. `SessionUser`)
reads the cookie, hashes the token, looks up the session, checks expiry, and
returns 401 if absent. `GET /api/monarchs` and `/api/reviews` then take
`SessionUser` instead of the hardcoded `USER_ID = 1`; the `user_id` comes from
the session. The old `KINGME_API_TOKEN` bearer check is removed once sessions
land (local dev without any users can keep an env flag to bypass, as today).

## CSRF

Short answer: not strictly required with `SameSite=Lax`, but we add tokens
anyway as defense-in-depth. `SameSite=Lax` means a cross-site POST does not
carry the session cookie, and every state-changing endpoint here is a POST —
so the classic CSRF vector is already closed. Lax still sends the cookie on
top-level GET navigations, which is safe only because no GET mutates state.
That invariant is fragile, so on top of it:

- **Synchronizer token**: each session row carries a random `csrf_token`
  (hex, from `rand`). `GET /api/auth/me` returns it to the PWA, which sends it
  back as the `X-CSRF-Token` header on every non-GET `/api/*` request. The
  extractor/middleware compares it to the session row (constant-time) and
  rejects mismatches with 403. A cross-site attacker cannot read the token
  (same-origin policy), so they cannot forge the header.
- **Origin check**: on all non-GET `/api/*` requests, require the `Origin`
  header (when present) to match the request host. Cheap second layer.
- Keep `SameSite=Lax` (not `Strict`) so the session survives normal top-level
  navigation to the app; the token + Origin check cover the residual risk.

## Database schema

Extends the existing `kingme.users` table and adds one table. All inside
`CREATE SCHEMA IF NOT EXISTS kingme` territory — apply via `schema.sql` like
the rest.

```sql
ALTER TABLE kingme.users
  ADD COLUMN IF NOT EXISTS email         TEXT UNIQUE,  -- login identifier
  ADD COLUMN IF NOT EXISTS password_hash TEXT,          -- PHC string, NULL until password set
  ADD COLUMN IF NOT EXISTS hash_algo     TEXT;          -- 'argon2id' — mirrors the PHC id;
                                                        -- explicit record for audits/migrations

CREATE TABLE IF NOT EXISTS kingme.sessions (
  token_hash CHAR(64) PRIMARY KEY,             -- hex SHA-256 of the session token
  user_id    BIGINT NOT NULL REFERENCES kingme.users(id) ON DELETE CASCADE,
  csrf_token CHAR(64) NOT NULL,                -- hex random; synchronizer token, see CSRF
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_idx    ON kingme.sessions (user_id);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx  ON kingme.sessions (expires_at);
```

Notes:

- `name` stays as the human-readable display name; `email` is the login
  identifier and the natural handle for a future email-based password reset.
  `email` is nullable only so the existing seed row survives — every real
  account sets it.
- `hash_algo` duplicates what the PHC string already encodes, deliberately:
  it makes "which algorithm is each row on" a one-line SQL query and gives an
  explicit migration handle when we ever switch algorithms.
- The existing seed `INSERT INTO kingme.users (name) VALUES ('jon')` still
  works; Jon's email + password are set once via a seed/migration or the first
  login bootstrap.

## Crate additions (`server/Cargo.toml`)

| Crate | Purpose |
|---|---|
| `argon2` | Argon2id hashing/verification, PHC strings |
| `rand` | session tokens (and salts if ever needed manually) |
| `sha2` | hash session tokens at rest |
| `base64` | base64url encode tokens (or use `base64urlsafedata` style const) |
| `axum-extra` (feature `cookie`) | cookie handling on responses, if we don't set headers manually |

`axum` itself covers the extractor/middleware side; no session framework
(`axum-login`/`tower-sessions`) needed at this size — a hand-rolled
`SessionUser` extractor over the existing `tokio_postgres::Client` is ~60
lines and fully transparent.

## Security notes

- Rate-limit login attempts (per email + per IP): simple in-memory
  counter is enough at family scale; a `login_attempts` table if we ever want
  it durable. Lockout or exponential backoff, not a hard lock (avoid DoS on
  Jon's own account).
- Generic 401 message on bad credentials; log the attempt server-side.
- Password policy: minimum length 12, no composition rules; optional
  check against HaveIBeenPwned's range API later.
- All state-changing endpoints are POSTs; combined with the CSRF measures
  above, no mutation is reachable via a cross-site GET navigation.
- All of this stays inside schema `kingme` — no impact on wsw / the French
  app sharing the instance.

## Open questions

- Password reset flow (email-based) — defer; seed/admin-set passwords cover
  the family use case initially.
- Open self-registration vs invite-only — recommend invite-only to start.
- Session length (30 days proposed) and whether to add sliding renewal.
