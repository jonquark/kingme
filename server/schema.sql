-- KingMe schema. Lives in its own schema so it can share a PostgreSQL
-- instance with other apps (wsw, French phrase app), per the README.
-- Designed multi-user from the start: all review state is keyed by
-- (user_id, monarch_id). Single user ("jon") is seeded for now.

CREATE SCHEMA IF NOT EXISTS kingme;

CREATE TABLE IF NOT EXISTS kingme.users (
  id         BIGSERIAL PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Closed, curated monarch dataset, seeded from data/monarchs.json.
-- Dates/reign kept as JSONB matching the shape of data/monarchs.json.
CREATE TABLE IF NOT EXISTS kingme.monarchs (
  id      TEXT PRIMARY KEY,
  name    TEXT NOT NULL,
  house   TEXT NOT NULL,
  born    JSONB NOT NULL,
  died    JSONB,               -- NULL for living monarchs
  reign   JSONB NOT NULL,
  living  BOOLEAN NOT NULL DEFAULT false,
  facts   JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- Per-user spaced-repetition state. `scheduler_state` is reserved for the
-- FSRS card parameters (Phase 2); until then it stays empty and `due` is
-- just "reviewed now". reps/lapses give minimal stats in the meantime.
CREATE TABLE IF NOT EXISTS kingme.review_state (
  user_id         BIGINT NOT NULL REFERENCES kingme.users(id),
  monarch_id      TEXT NOT NULL REFERENCES kingme.monarchs(id),
  reps            INT NOT NULL DEFAULT 0,
  lapses          INT NOT NULL DEFAULT 0,
  last_review     TIMESTAMPTZ,
  due             TIMESTAMPTZ NOT NULL DEFAULT now(),
  scheduler_state JSONB NOT NULL DEFAULT '{}'::jsonb,
  PRIMARY KEY (user_id, monarch_id)
);

INSERT INTO kingme.users (name) VALUES ('jon') ON CONFLICT (name) DO NOTHING;
